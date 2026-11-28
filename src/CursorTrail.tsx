import { useEffect } from "react";

export default function CursorTrail() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(pointer: coarse)");
    if (reducedMotion.matches || coarsePointer.matches) return;

    let lastX = 0;
    let lastY = 0;
    let lastSpawn = 0;
    const particles: HTMLElement[] = [];

    const onMove = (event: PointerEvent) => {
      const now = performance.now();
      const distance = Math.hypot(event.clientX - lastX, event.clientY - lastY);
      if (distance < 34 || now - lastSpawn < 55) return;
      lastX = event.clientX;
      lastY = event.clientY;
      lastSpawn = now;

      const particle = document.createElement("span");
      particle.className = "ice-particle";
      particle.textContent = "🧊";
      particle.style.left = `${event.clientX}px`;
      particle.style.top = `${event.clientY}px`;
      particle.style.setProperty("--turn", `${Math.round(Math.random() * 36 - 18)}deg`);
      document.body.append(particle);
      particles.push(particle);

      window.setTimeout(() => {
        particle.remove();
        const index = particles.indexOf(particle);
        if (index >= 0) particles.splice(index, 1);
      }, 780);

      while (particles.length > 12) particles.shift()?.remove();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      particles.forEach((particle) => particle.remove());
    };
  }, []);

  return null;
}
