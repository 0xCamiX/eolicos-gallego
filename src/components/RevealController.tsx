import { useGSAP } from '@gsap/react';
import { gsap } from '@/lib/gsap';

/**
 * Controlador global de reveals: anima cualquier elemento estático
 * (renderizado por Astro) marcado con [data-reveal] al entrar al viewport.
 * data-reveal-delay="0.15" permite escalonar tarjetas.
 */
export default function RevealController() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      for (const el of gsap.utils.toArray<HTMLElement>('[data-reveal]')) {
        gsap.from(el, {
          y: 36,
          autoAlpha: 0,
          duration: 0.9,
          ease: 'power3.out',
          delay: Number(el.dataset.revealDelay ?? 0),
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        });
      }
    });

    // Foco radial que sigue el cursor en .spotlight-card (solo cursor fino)
    mm.add('(pointer: fine)', () => {
      const cleanups: (() => void)[] = [];
      for (const card of gsap.utils.toArray<HTMLElement>('.spotlight-card')) {
        const move = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--spot-x', `${e.clientX - r.left}px`);
          card.style.setProperty('--spot-y', `${e.clientY - r.top}px`);
        };
        card.addEventListener('pointermove', move);
        cleanups.push(() => card.removeEventListener('pointermove', move));
      }
      return () => {
        for (const fn of cleanups) fn();
      };
    });
  });

  return null;
}
