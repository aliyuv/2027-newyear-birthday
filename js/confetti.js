/**
 * 零依赖金色与玫瑰花瓣彩带礼花引擎
 */
(function () {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles = [];
  let rafId = null;

  const COLORS = [
    "#fff1cc",
    "#f4cc82",
    "#f38bb2",
    "#ff6f9c",
    "#ffd9e6",
    "#c9a7ff",
    "#ffdf91"
  ];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener("resize", resize);
  resize();

  function spawn(options) {
    const x = options.x != null ? options.x : width * 0.5;
    const y = options.y != null ? options.y : height * 0.45;
    const count = options.count || 75;
    const spread = options.spread || Math.PI * 1.4;
    const baseAngle = options.angle != null ? options.angle : -Math.PI / 2;
    const speedMin = options.speedMin || 4;
    const speedMax = options.speedMax || 13;

    for (let i = 0; i < count; i++) {
      const angle = baseAngle + (Math.random() - 0.5) * spread;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 2,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        tiltPhase: Math.random() * Math.PI * 2,
        tiltSpeed: 0.08 + Math.random() * 0.12,
        gravity: 0.16 + Math.random() * 0.08,
        drag: 0.985,
        alpha: 1,
        decay: 0.005 + Math.random() * 0.006,
        shape: Math.random() < 0.25 ? "circle" : "ribbon"
      });
    }

    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function tick() {
    ctx.clearRect(0, 0, width, height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.rotSpeed;
      p.tiltPhase += p.tiltSpeed;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > height + 40) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.w * 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const scaleY = Math.cos(p.tiltPhase);
        ctx.scale(1, Math.max(0.2, Math.abs(scaleY)));
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }

      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  window.ConfettiFX = {
    burst(x, y, count) {
      spawn({
        x: x != null ? x : width * 0.5,
        y: y != null ? y : height * 0.42,
        count: count || 80
      });
    },
    celebrationShower() {
      spawn({ x: width * 0.18, y: height * 0.62, count: 65, angle: -Math.PI * 0.32, spread: 1.0, speedMax: 15 });
      spawn({ x: width * 0.82, y: height * 0.62, count: 65, angle: -Math.PI * 0.68, spread: 1.0, speedMax: 15 });
      setTimeout(() => {
        spawn({ x: width * 0.5, y: height * 0.32, count: 95, spread: Math.PI * 2, speedMax: 12 });
      }, 280);
    }
  };
})();
