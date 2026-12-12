import type { SongSection } from "./songs.ts";

export interface SongSpecialContext {
  canvas: HTMLCanvasElement;
  section: SongSection;
}

export interface SongSpecial {
  id: string;
  sections: string[];
}

export interface SongSpecialRenderer {
  start(context: SongSpecialContext): SongSpecialPlayback;
}

export interface SongSpecialPlayback {
  stop(): void;
  pause(): void;
  resume(): void;
}

const pastelFireworks: SongSpecialRenderer = {
  start({ canvas }) {
    canvas.classList.add("is-active");
    const ctx = canvas.getContext("2d");
    if (!ctx) return {
      stop: () => { canvas.classList.remove("is-active"); },
      pause: () => {},
      resume: () => {},
    };

    let frame = 0;
    let animation = 0;
    let lastBurst = 0;
    let particles: Array<{ x: number; y: number; vx: number; vy: number; age: number; life: number; colour: string }> = [];
    const colours = ["#ffb3c6", "#ffd6a5", "#fdffb6", "#caffbf", "#9bf6ff", "#bdb2ff", "#ffc6ff"];

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * ratio);
      canvas.height = Math.round(window.innerHeight * ratio);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const burst = () => {
      const x = Math.random() * window.innerWidth;
      const y = window.innerHeight * (0.12 + Math.random() * 0.55);
      const colour = colours[Math.floor(Math.random() * colours.length)];
      const count = 30 + Math.floor(Math.random() * 22);
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 3.3;
        particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, age: 0, life: 55 + Math.random() * 45, colour });
      }
    };

    const draw = () => {
      frame += 1;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (frame - lastBurst > 45 + Math.random() * 40) {
        burst();
        lastBurst = frame;
      }
      particles = particles.filter((particle) => particle.age < particle.life);
      for (const particle of particles) {
        particle.age += 1;
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.025;
        ctx.globalAlpha = Math.max(0, 1 - particle.age / particle.life);
        ctx.fillStyle = particle.colour;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      animation = requestAnimationFrame(draw);
    };
    animation = requestAnimationFrame(draw);

    return {
      stop() {
        cancelAnimationFrame(animation);
        window.removeEventListener("resize", resize);
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        particles = [];
        canvas.classList.remove("is-active");
      },
      pause() {
        cancelAnimationFrame(animation);
      },
      resume() {
        animation = requestAnimationFrame(draw);
      },
    };
  },
};

export const songSpecialRenderers: Partial<Record<string, SongSpecialRenderer>> = {
  "pastel-fireworks": pastelFireworks,
};

export function applySongSpecials(
  canvas: HTMLCanvasElement,
  specials: SongSpecial[] | undefined,
  section: SongSection | undefined,
): SongSpecialPlayback {
  const playbacks = (specials ?? []).flatMap((special) => {
    const renderer = songSpecialRenderers[special.id];
    if (!renderer || !section || !special.sections.includes(section.id)) return [];
    return [renderer.start({ canvas, section })];
  });
  return {
    stop() { playbacks.forEach((playback) => { playback.stop(); }); },
    pause() { playbacks.forEach((playback) => { playback.pause(); }); },
    resume() { playbacks.forEach((playback) => { playback.resume(); }); },
  };
}
