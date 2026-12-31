/**
 * 全屏高分屏玫瑰星空 + 飘落玫瑰花瓣 + 流星 + 物理烟花引擎
 * 支持 4 种烟花形态：菊花、浪漫爱心、金色垂柳、玫瑰双环；轻点夜空即可定点燃放！
 */
(function () {
  const canvas = document.getElementById("sky-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let stars = [];
  let petals = [];
  let shootingStars = [];
  let rockets = [];
  let sparks = [];

  let celebrationMode = false;
  let autoLaunchTimer = 0;
  let lastTime = performance.now();

  const PALETTES = [
    ["#ffe6f0", "#ff7ba9", "#ff4f8b"], // 浪漫玫瑰粉
    ["#fff5dc", "#f7c986", "#ff99b8"], // 香槟玫瑰金
    ["#ffe8f5", "#e29cff", "#ff85b3"], // 暮光丁香粉
    ["#fff8e8", "#ffd48a", "#ffb09c"], // 蜜桃晚霞金
    ["#ffdce8", "#ff6d9f", "#ffe39e"]  // 心动双色恋
  ];

  const PETAL_COLORS = [
    "rgba(255, 168, 200, 0.42)",
    "rgba(255, 134, 178, 0.36)",
    "rgba(255, 206, 222, 0.4)",
    "rgba(255, 214, 186, 0.34)"
  ];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initStars();
    initPetals();
  }

  function initStars() {
    const count = Math.min(200, Math.max(85, Math.floor((width * height) / 7600)));
    stars = [];
    for (let i = 0; i < count; i++) {
      const tintPick = Math.random();
      let color = "#fff9f5";
      if (tintPick < 0.36) color = "#ffd9e6";
      else if (tintPick < 0.64) color = "#ffe8be";
      else if (tintPick < 0.78) color = "#f0d4ff";

      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.5 + Math.random() * 1.55,
        alpha: 0.28 + Math.random() * 0.72,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.024,
        color
      });
    }
  }

  function createPetal(randomY) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -20 - Math.random() * 80,
      size: 4.5 + Math.random() * 5.5,
      vy: 0.38 + Math.random() * 0.55,
      vx: -0.25 + Math.random() * 0.5,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.018,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.028,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]
    };
  }

  function initPetals() {
    const count = width < 640 ? 15 : 24;
    petals = [];
    for (let i = 0; i < count; i++) {
      petals.push(createPetal(true));
    }
  }

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.6, p.size * 0.85, p.size * 0.6, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.85, p.size * 0.6, -p.size * 0.9, -p.size * 0.6, 0, -p.size);
    ctx.fill();
    ctx.restore();
  }

  function spawnShootingStar() {
    const startX = width * (0.2 + Math.random() * 0.75);
    const startY = height * (0.04 + Math.random() * 0.32);
    const speed = 9 + Math.random() * 6.5;
    const angle = Math.PI * 0.74 + (Math.random() - 0.5) * 0.14;
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: 75 + Math.random() * 68,
      alpha: 1
    });
  }

  function launchRocket(targetX, targetY, forcedType) {
    const tx = targetX != null ? targetX : width * (0.14 + Math.random() * 0.72);
    const ty = targetY != null ? targetY : height * (0.14 + Math.random() * 0.36);
    const startX = tx + (Math.random() - 0.5) * 85;
    const startY = height + 12;

    const dx = tx - startX;
    const dy = ty - startY;
    const dist = Math.hypot(dx, dy);
    const speed = 11.5 + Math.random() * 3.5;

    const types = ["chrysanthemum", "willow", "ring", "heart", "heart"];
    const type = forcedType || (
      celebrationMode && Math.random() < 0.44
        ? "heart"
        : types[Math.floor(Math.random() * types.length)]
    );

    const palette = type === "heart"
      ? ["#ffe6f0", "#ff6d9f", "#ffd9a0"]
      : PALETTES[Math.floor(Math.random() * PALETTES.length)];

    rockets.push({
      x: startX,
      y: startY,
      tx,
      ty,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      trail: [],
      color: palette[1],
      palette,
      type
    });
  }

  function explode(rocket) {
    const { x, y, palette, type } = rocket;

    if (window.AudioEngine && Math.random() < 0.65) {
      window.AudioEngine.playFireworkPop();
    }

    if (type === "heart") {
      // 参数方程生成一颗浪漫玫瑰爱心烟花
      const points = width < 560 ? 58 : 72;
      const scale = Math.min(width, height) < 560 ? 0.21 : 0.29;
      for (let i = 0; i < points; i++) {
        const t = (i / points) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const jitter = 0.94 + Math.random() * 0.13;
        sparks.push({
          x,
          y,
          vx: hx * scale * jitter,
          vy: hy * scale * jitter,
          color: palette[i % palette.length],
          size: 2.2 + Math.random() * 1.4,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.006,
          gravity: 0.03,
          drag: 0.955,
          twinkle: true,
          trail: []
        });
      }
      // 爱心内部香槟金星尘
      for (let i = 0; i < 20; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 0.6 + Math.random() * 2.2;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          color: "#fff3d4",
          size: 1.8,
          alpha: 0.95,
          decay: 0.02,
          gravity: 0.02,
          drag: 0.95,
          twinkle: true,
          trail: []
        });
      }
      return;
    }

    if (type === "willow") {
      const count = width < 560 ? 56 : 76;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 1.5 + Math.random() * 4.7;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          color: i % 3 === 0 ? "#ffe3ee" : "#f8c982",
          size: 1.8 + Math.random() * 1.2,
          alpha: 1,
          decay: 0.0085 + Math.random() * 0.005,
          gravity: 0.065,
          drag: 0.972,
          twinkle: true,
          trail: []
        });
      }
      return;
    }

    if (type === "ring") {
      const outer = 46;
      const inner = 24;
      for (let i = 0; i < outer; i++) {
        const a = (i / outer) * Math.PI * 2;
        const s = 4.4 + (Math.random() - 0.5) * 0.5;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          color: palette[0],
          size: 2.2,
          alpha: 1,
          decay: 0.014,
          gravity: 0.035,
          drag: 0.96,
          twinkle: false,
          trail: []
        });
      }
      for (let i = 0; i < inner; i++) {
        const a = (i / inner) * Math.PI * 2;
        const s = 2.4 + (Math.random() - 0.5) * 0.4;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s,
          color: palette[1],
          size: 2.0,
          alpha: 1,
          decay: 0.016,
          gravity: 0.033,
          drag: 0.958,
          twinkle: true,
          trail: []
        });
      }
      return;
    }

    // 玫瑰金菊花烟花
    const count = width < 560 ? 58 : 80;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 1.4 + Math.random() * 5.4;
      sparks.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        color: palette[Math.floor(Math.random() * palette.length)],
        size: 1.7 + Math.random() * 1.4,
        alpha: 1,
        decay: 0.013 + Math.random() * 0.008,
        gravity: 0.044,
        drag: 0.962,
        twinkle: Math.random() < 0.55,
        trail: []
      });
    }
  }

  function render(now) {
    const dt = Math.min(48, now - lastTime);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    // 1. 温柔星河
    for (let i = 0; i < stars.length; i++) {
      const st = stars[i];
      st.phase += st.speed;
      const a = st.alpha * (0.55 + 0.45 * Math.sin(st.phase));
      ctx.globalAlpha = a;
      ctx.fillStyle = st.color;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 2. 飘落的浪漫玫瑰花瓣
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.swayPhase += p.swaySpeed;
      p.x += p.vx + Math.sin(p.swayPhase) * 0.45;
      p.y += p.vy;
      p.rot += p.rotSpeed;

      if (p.y > height + 24 || p.x < -30 || p.x > width + 30) {
        petals[i] = createPetal(false);
      }
      drawPetal(p);
    }

    // 3. 偶发流星
    if (Math.random() < 0.0045) {
      spawnShootingStar();
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const s = shootingStars[i];
      s.x += s.vx;
      s.y += s.vy;
      s.alpha -= 0.018;

      if (s.alpha <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }

      const tailX = s.x - s.vx * (s.len / 12);
      const tailY = s.y - s.vy * (s.len / 12);
      const grad = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 228, 240, ${s.alpha})`);
      grad.addColorStop(1, "rgba(255, 228, 240, 0)");

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }

    // 4. 自动氛围烟花调度
    autoLaunchTimer += dt;
    const interval = celebrationMode ? 700 : 2800;
    if (autoLaunchTimer > interval) {
      autoLaunchTimer = 0;
      if (rockets.length < (celebrationMode ? 6 : 3)) {
        launchRocket();
      }
    }

    // 5. 上升火箭
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 9) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;

      for (let j = 0; j < r.trail.length; j++) {
        const pt = r.trail[j];
        ctx.globalAlpha = (j / r.trail.length) * 0.72;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#fff5eb";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
      ctx.fill();

      const distLeft = Math.hypot(r.tx - r.x, r.ty - r.y);
      if (distLeft < 16 || r.y <= r.ty) {
        explode(r);
        rockets.splice(i, 1);
      }
    }

    // 6. 绽放粒子
    ctx.globalCompositeOperation = "lighter";
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 6) p.trail.shift();

      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0.02) {
        sparks.splice(i, 1);
        continue;
      }

      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let k = 1; k < p.trail.length; k++) {
          ctx.lineTo(p.trail[k].x, p.trail[k].y);
        }
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.alpha * 0.45;
        ctx.lineWidth = p.size * 0.65;
        ctx.stroke();
      }

      const flicker = p.twinkle && Math.random() < 0.25 ? 0.45 : 1;
      ctx.globalAlpha = Math.max(0, p.alpha * flicker);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;

    requestAnimationFrame(render);
  }

  // 点击或轻触空白夜空定点放烟花 + 冒出一颗小爱心
  canvas.addEventListener("pointerdown", (e) => {
    const type = Math.random() < 0.45 ? "heart" : undefined;
    launchRocket(e.clientX, e.clientY, type);
    if (window.spawnTapHeart) {
      window.spawnTapHeart(e.clientX, e.clientY);
    }
  });

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(render);

  window.FireworksEngine = {
    launchAt(x, y, type) {
      launchRocket(x, y, type);
    },
    launchHeart(x, y) {
      launchRocket(
        x != null ? x : width * (0.28 + Math.random() * 0.44),
        y != null ? y : height * (0.2 + Math.random() * 0.22),
        "heart"
      );
    },
    launchSalvo(count) {
      const total = count || 6;
      for (let i = 0; i < total; i++) {
        setTimeout(() => {
          const tx = width * (0.12 + ((i + 0.5) / total) * 0.76);
          const ty = height * (0.16 + Math.random() * 0.26);
          launchRocket(tx, ty, i === Math.floor(total / 2) ? "heart" : undefined);
        }, i * 190);
      }
    },
    setCelebrationMode(enabled) {
      celebrationMode = Boolean(enabled);
      if (celebrationMode) {
        this.launchSalvo(7);
      }
    }
  };
})();
