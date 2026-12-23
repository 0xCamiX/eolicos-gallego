/**
 * Escena ilustrativa del estudio eólico: corte de una bodega con el viento
 * pasando sobre la cubierta y el aire caliente saliendo por el extractor.
 * No es el software de simulación: solo explica visualmente el concepto.
 */

export interface WindSceneState {
  /** Viento de la zona en m/s */
  wind: number;
  /** Posición en la cubierta: -1 alero izquierdo, 0 cumbrera */
  position: number;
}

interface Building {
  width: number;
  height: number;
  ground: number;
  center: number;
  half: number;
  wall: number;
  ridge: number;
}

const COLORS = {
  ink: '#232323',
  slow: [150, 178, 166],
  fast: [6, 105, 70],
  heat: '255, 138, 76',
} as const;

const MAX_WIND = 8;
const STREAK_POINTS = 9;

/** Valor pseudoaleatorio estable entre 0 y 1 para repartir partículas. */
const scatter = (index: number, seed: number) => {
  const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const createBuilding = (width: number, height: number): Building => ({
  width,
  height,
  ground: height - 2,
  center: width * 0.5,
  half: Math.min(width * 0.4, 430),
  wall: height * 0.26,
  ridge: height * 0.45,
});

const roofHeight = (b: Building, x: number) => {
  const distance = Math.min(1, Math.abs(x - b.center) / b.half);
  return b.wall + (b.ridge - b.wall) * (1 - distance);
};

/** Contorno suave que el viento rodea (cubierta más rampa de aire). */
const flowObstacle = (b: Building, x: number) => {
  const distance = Math.abs(x - b.center) / b.half;
  if (distance > 1) {
    return (b.wall + 6) * Math.exp(-(((distance - 1) / 0.4) ** 2));
  }
  const soft = Math.min(1, Math.sqrt(distance ** 2 + 0.006));
  return b.wall + 6 + (b.ridge - b.wall) * (1 - soft);
};

/** Altura de una línea de corriente y aceleración local, conservando caudal. */
const sampleFlow = (b: Building, x: number, baseHeight: number) => {
  const reach = b.height * 0.9;
  const lift = flowObstacle(b, x) * Math.exp(-baseHeight / reach);
  return { height: baseHeight + lift, speed: 1 / (1 - lift / reach) };
};

const mixColor = (amount: number, alpha: number) => {
  const channels = COLORS.slow.map((from, i) =>
    Math.round(from + (COLORS.fast[i] - from) * amount),
  );
  return `rgba(${channels.join(', ')}, ${alpha})`;
};

const drawStreamline = (
  ctx: CanvasRenderingContext2D,
  b: Building,
  from: number,
  to: number,
  baseHeight: number,
  points: number,
) => {
  ctx.beginPath();
  for (let i = 0; i <= points; i++) {
    const x = from + ((to - from) * i) / points;
    ctx.lineTo(x, b.ground - sampleFlow(b, x, baseHeight).height);
  }
  ctx.stroke();
};

const drawWind = (
  ctx: CanvasRenderingContext2D,
  b: Building,
  wind: number,
  travel: number,
) => {
  ctx.lineCap = 'round';
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(6, 105, 70, 0.13)';
  for (let base = 4; base < b.height; base += b.height / 17) {
    drawStreamline(ctx, b, 0, b.width, base, 72);
  }

  const streaks = Math.round(Math.min(190, 50 + b.width / 9));
  const margin = 160;
  const span = b.width + margin * 2;
  for (let i = 0; i < streaks; i++) {
    const baseHeight = 3 + scatter(i, 1) ** 1.3 * b.height * 0.92;
    const pace = 0.8 + scatter(i, 3) * 0.4;
    const x = ((scatter(i, 2) * span + travel * pace) % span) - margin;
    const { speed } = sampleFlow(b, x, baseHeight);
    const length = (14 + wind * 7) * speed;
    const amount = Math.min(1, (speed - 1) * 1.1 + wind / 22);
    ctx.lineWidth = 1.4 + amount * 1.1;
    ctx.strokeStyle = mixColor(amount, 0.85);
    drawStreamline(ctx, b, x - length, x, baseHeight, STREAK_POINTS);
  }
};

const traceBuilding = (ctx: CanvasRenderingContext2D, b: Building) => {
  ctx.beginPath();
  ctx.moveTo(b.center - b.half, b.ground);
  ctx.lineTo(b.center - b.half, b.ground - b.wall);
  ctx.lineTo(b.center, b.ground - b.ridge);
  ctx.lineTo(b.center + b.half, b.ground - b.wall);
  ctx.lineTo(b.center + b.half, b.ground);
  ctx.closePath();
};

const drawInterior = (
  ctx: CanvasRenderingContext2D,
  b: Building,
  extractorX: number,
  wind: number,
  travel: number,
) => {
  const inletY = b.ground - roofHeight(b, extractorX);
  const ridgeY = b.ground - b.ridge;

  ctx.save();
  traceBuilding(ctx, b);
  ctx.fillStyle = COLORS.ink;
  ctx.fill();
  ctx.clip();

  // El calor que queda por encima de la toma de aire no tiene salida.
  const heat = ctx.createLinearGradient(0, ridgeY, 0, inletY + b.wall * 0.75);
  const strength = 0.95 - (wind / MAX_WIND) * 0.4;
  const trapped = Math.min(0.75, (inletY - ridgeY) / (b.wall * 1.4));
  heat.addColorStop(0, `rgba(${COLORS.heat}, ${strength * (0.45 + trapped)})`);
  heat.addColorStop(trapped, `rgba(${COLORS.heat}, ${strength * 0.45})`);
  heat.addColorStop(1, `rgba(${COLORS.heat}, 0)`);
  ctx.fillStyle = heat;
  ctx.fillRect(b.center - b.half, ridgeY, b.half * 2, b.ridge);

  const motes = Math.round(b.half / 6);
  for (let i = 0; i < motes; i++) {
    const progress = (scatter(i, 5) + travel * 0.0011) % 1;
    const startX = b.center + (scatter(i, 4) * 1.8 - 0.9) * b.half;
    const x = startX + (extractorX - startX) * progress ** 2;
    const y = b.ground + (inletY - b.ground) * progress;
    ctx.fillStyle = `rgba(255, 196, 158, ${Math.sin(progress * Math.PI) * 0.9})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
};

const drawExhaust = (
  ctx: CanvasRenderingContext2D,
  b: Building,
  extractorX: number,
  outletHeight: number,
  travel: number,
) => {
  let baseHeight = 0;
  for (let i = 0; i < 12; i++) {
    baseHeight =
      outletHeight -
      flowObstacle(b, extractorX) * Math.exp(-baseHeight / (b.height * 0.9));
  }
  const reach = Math.min(260, b.width * 0.3);
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 16; i++) {
    const progress = (scatter(i, 7) + travel * 0.0022) % 1;
    const x = extractorX + progress * reach;
    const spread = (scatter(i, 8) - 0.5) * (16 + progress * 34);
    ctx.strokeStyle = `rgba(222, 92, 36, ${(1 - progress) * 0.8})`;
    drawStreamline(ctx, b, x, x + 16, baseHeight + spread, 4);
  }
};

export const drawWindScene = (
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number },
  state: WindSceneState,
  /** Distancia recorrida por el viento, en px */
  travel: number,
  extractorImage: HTMLImageElement,
) => {
  const b = createBuilding(size.width, size.height);
  const extractorX = b.center + state.position * b.half;
  const extractorHeight = b.height * 0.2;
  const roof = roofHeight(b, extractorX);

  ctx.clearRect(0, 0, b.width, b.height);
  drawWind(ctx, b, state.wind, travel);
  drawExhaust(ctx, b, extractorX, roof + extractorHeight * 0.62, travel);

  if (extractorImage.complete && extractorImage.naturalWidth > 0) {
    const width =
      (extractorHeight * extractorImage.naturalWidth) /
      extractorImage.naturalHeight;
    ctx.drawImage(
      extractorImage,
      extractorX - width / 2,
      b.ground - roof - extractorHeight + b.height * 0.03,
      width,
      extractorHeight,
    );
  }

  drawInterior(ctx, b, extractorX, state.wind, travel);

  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  traceBuilding(ctx, b);
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(0, b.ground, b.width, 2);
};
