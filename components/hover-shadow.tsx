"use client";

import type { PointerEvent, ReactNode } from "react";

/** Desplazamiento máximo de la sombra, en píxeles. */
const MAX_SHIFT = 14;

/**
 * Sombra con efecto 3D: al pasar el ratón se desplaza al lado contrario del
 * cursor, como si este fuera la luz. El contenido no se mueve. Queda quieta en
 * pantallas táctiles y si la persona pidió reducir el movimiento.
 */
export function HoverShadow({ children }: { children: ReactNode }) {
  function handleMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    const el = event.currentTarget;
    const box = el.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    el.style.setProperty("--sx", `${-x * 2 * MAX_SHIFT}px`);
    el.style.setProperty("--sy", `${-y * 2 * MAX_SHIFT}px`);
  }

  function handleLeave(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--sx");
    event.currentTarget.style.removeProperty("--sy");
  }

  return (
    <div
      className="rounded-2xl shadow-[0_2px_4px_rgb(40_40_60/0.06),calc(var(--sx,0px)*0.5)_calc(10px+var(--sy,0px)*0.5)_18px_-4px_rgb(40_40_60/0.11),var(--sx,0px)_calc(24px+var(--sy,0px))_40px_-12px_rgb(40_40_60/0.18)] transition-shadow duration-300 ease-out motion-reduce:[--sx:0px]! motion-reduce:[--sy:0px]!"
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </div>
  );
}
