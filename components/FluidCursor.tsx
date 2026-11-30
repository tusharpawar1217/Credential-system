import React, { useEffect, useRef } from 'react';

const FluidCursor: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Respect user reduced-motion preference
    if (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let isMounted = true;
    let fluidSim: { stop: () => void } | null = null;

    const cleanupFns: Array<() => void> = [];

    import('webgl-fluid-enhanced')
      .then((mod) => {
        if (!isMounted || !containerRef.current) return;

        const Ctor = mod.default || (mod as unknown as new (el: HTMLElement) => any);
        if (typeof Ctor !== 'function') return;

        const sim = new Ctor(containerRef.current);
        fluidSim = sim;

        sim.setConfig({
          colorPalette: ['#0099FF', '#38BDF8', '#06B6D4', '#818CF8'],
          brightness: 0.75,
          colorful: true,
          colorUpdateSpeed: 4,
          transparent: true,
          simResolution: 128,
          dyeResolution: 512,
          densityDissipation: 2.6,
          velocityDissipation: 2,
          pressure: 0.8,
          pressureIterations: 10,
          curl: 15,
          splatRadius: 0.12,
          splatForce: 2500,
          shading: true,
          bloom: true,
          bloomIntensity: 0.2,
          bloomThreshold: 0.2,
        });

        sim.start();

        const canvas = containerRef.current.querySelector('canvas');
        if (!canvas) return;

        const relay = (type: string, clientX: number, clientY: number) => {
          const evt = new MouseEvent(type, {
            clientX,
            clientY,
            bubbles: false,
            cancelable: true,
            view: window,
          });
          canvas.dispatchEvent(evt);
        };

        const onMouseMove = (e: MouseEvent) => relay('mousemove', e.clientX, e.clientY);
        const onMouseDown = (e: MouseEvent) => relay('mousedown', e.clientX, e.clientY);
        const onMouseUp = (e: MouseEvent) => relay('mouseup', e.clientX, e.clientY);
        const onTouchMove = (e: TouchEvent) => {
          if (e.touches && e.touches[0]) {
            relay('mousemove', e.touches[0].clientX, e.touches[0].clientY);
          }
        };
        const onTouchStart = (e: TouchEvent) => {
          if (e.touches && e.touches[0]) {
            relay('mousedown', e.touches[0].clientX, e.touches[0].clientY);
          }
        };

        window.addEventListener('mousemove', onMouseMove, { passive: true });
        window.addEventListener('mousedown', onMouseDown, { passive: true });
        window.addEventListener('mouseup', onMouseUp, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: true });
        window.addEventListener('touchstart', onTouchStart, { passive: true });

        cleanupFns.push(() => {
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mousedown', onMouseDown);
          window.removeEventListener('mouseup', onMouseUp);
          window.removeEventListener('touchmove', onTouchMove);
          window.removeEventListener('touchstart', onTouchStart);
        });
      })
      .catch(() => {
        // Gracefully ignore if WebGL is unavailable
      });

    return () => {
      isMounted = false;
      cleanupFns.forEach((fn) => fn());
      if (fluidSim && typeof fluidSim.stop === 'function') {
        try {
          fluidSim.stop();
        } catch {
          // ignore cleanup errors
        }
      }
      if (container) {
        container.innerHTML = '';
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen pointer-events-none z-[9999] overflow-hidden"
    >
      <div
        id="fluid-container"
        ref={containerRef}
        className="w-full h-full pointer-events-none"
      />
    </div>
  );
};

export default FluidCursor;
