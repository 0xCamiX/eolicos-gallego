import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

// Las ondas solo desplazan el color hacia abajo (más oscuro): así el texto
// blanco nunca queda sobre un tono más claro que el del degradado base.
const FRAGMENT_SHADER = `
precision highp float;
uniform vec2 resolution;
uniform float time;

vec3 ramp(float t) {
  vec3 c = vec3(0.137);
  c = mix(c, vec3(0.106, 0.184, 0.153), smoothstep(0.08, 0.34, t));
  c = mix(c, vec3(0.043, 0.302, 0.212), smoothstep(0.26, 0.58, t));
  c = mix(c, vec3(0.020, 0.520, 0.345), smoothstep(0.52, 0.80, t));
  c = mix(c, vec3(0.247, 0.698, 0.522), smoothstep(0.80, 0.90, t));
  c = mix(c, vec3(0.725, 0.886, 0.816), smoothstep(0.87, 0.96, t));
  return mix(c, vec3(0.945), smoothstep(0.93, 1.0, t));
}

void main() {
  vec2 uv = gl_FragCoord.xy / resolution;
  float y = 1.0 - uv.y;
  float wave = 0.5
    + 0.28 * sin(uv.x * 11.5 + 1.2 + time * 0.16)
    + 0.14 * sin(uv.x * 6.3 - 0.8 - time * 0.11)
    + 0.08 * sin(uv.x * 19.0 + time * 0.22);
  float amplitude = 0.32 * (1.0 - 0.75 * smoothstep(0.72, 1.0, y));
  float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  gl_FragColor = vec4(ramp(y - amplitude * wave) + (noise - 0.5) / 128.0, 1.0);
}
`;

const createProgram = (gl: WebGLRenderingContext): WebGLProgram | null => {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

/** Degradado ondulante. Sin WebGL queda visible el fondo CSS del contenedor. */
export default function WindGradient() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl', { alpha: true, antialias: false });
    if (!canvas || !gl) return;
    const program = createProgram(gl);
    if (!program) return;

    // biome-ignore lint/correctness/useHookAtTopLevel: es la API de WebGL, no un hook
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, 'resolution');
    const time = gl.getUniformLocation(program, 'time');

    const draw = (ms: number) => {
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform1f(time, ms / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let frame = 0;
    const loop = (ms: number) => {
      draw(ms);
      frame = requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(performance.now());
    });
    resizeObserver.observe(canvas);

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !reduceMotion) {
        frame = requestAnimationFrame(loop);
      }
    });
    visibilityObserver.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
