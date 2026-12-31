/**
 * 2027 跨年 & 女朋友生日专属网站 · 主交互控制器
 * 相识纪念日：2026.11.20 · 玫瑰星河浪漫版 + 移动端交互适配
 */
(function () {
  const cfg = window.CELEBRATION_CONFIG || {};
  const $ = (id) => document.getElementById(id);

  // 本地持久化键名（v2 对应 2026.11.20 专属文案）
  const STORAGE_KEYS = {
    coupons: "ny2027_claimed_coupons_v2",
    wishes: "ny2027_bucket_wishes_v2"
  };

  // ==================== 工具函数 ====================
  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, "0");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const container = $("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3300);
  }

  function launchWishLantern(text) {
    const layer = $("lantern-layer");
    if (!layer) return;
    const item = document.createElement("div");
    item.className = "wish-lantern";
    const leftPct = 20 + Math.random() * 60;
    const drift = (Math.random() - 0.5) * 120;
    item.style.left = `${leftPct}%`;
    item.style.setProperty("--drift", `${drift}px`);
    item.innerHTML = `<span>🏮</span><span>${escapeHtml(text)}</span>`;
    layer.appendChild(item);
    setTimeout(() => item.remove(), 9200);
  }

  function spawnTapHeart(x, y) {
    const layer = $("lantern-layer");
    if (!layer) return;
    const symbols = ["♥", "💖", "✨"];
    for (let i = 0; i < 2; i++) {
      const heart = document.createElement("span");
      heart.className = "tap-heart";
      heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      heart.style.left = `${x + (Math.random() - 0.5) * 20}px`;
      heart.style.top = `${y + (Math.random() - 0.5) * 16}px`;
      heart.style.setProperty("--hx", `${(Math.random() - 0.5) * 54}px`);
      layer.appendChild(heart);
      setTimeout(() => heart.remove(), 1300);
    }
  }
  window.spawnTapHeart = spawnTapHeart;

  // ==================== 1. 文案与基础信息注入 ====================
  function applyConfigTexts() {
    const name = cfg.girlfriendName || "亲爱的";
    const ageText = cfg.birthdayAge ? `${cfg.birthdayAge} 岁` : "";

    document.title = `致 ${name} · 2027 跨年 & ${ageText}生日快乐 ♥`;

    $("nav-brand-text").textContent = `2027 · 致 ${name}`;
    $("opening-badge").textContent = cfg.opening?.badge || "2026.11.20 初遇 ♥ 2027.01.01 跨年 & 生日";
    $("opening-title").textContent = cfg.opening?.title || `致我最偏爱的 ${name}`;
    $("opening-subtitle").textContent = cfg.opening?.subtitle || "";
    $("opening-btn-text").textContent = cfg.opening?.buttonText || "拆开你的 2027 浪漫礼物";
    $("opening-tip").textContent = cfg.opening?.tip || "";

    $("hero-girlfriend-name").textContent = name;
    $("hero-badge-text").textContent = cfg.hero?.countdownBadge || "2026.11.20 相遇 → 一起迎来的第一个跨年 & 生日";
    $("hero-headline").textContent = `2027 跨年 & ${ageText}生日倒计时`;
    $("hero-subtitle").textContent = cfg.hero?.countdownSubtitle || "";
    $("anniversary-label").textContent = cfg.anniversaryLabel || "2026.11.20";

    $("cake-title").textContent = cfg.cake?.title || "点亮属于你的 2027 生日烛光";
    $("cake-subtitle").textContent = cfg.cake?.subtitle || "";
    $("blown-text").textContent = cfg.cake?.blownMessage || "你的心愿已经被 2027 的玫瑰星河签收啦！";

    $("envelope-title").textContent = cfg.loveLetter?.envelopeTitle || "寄给 2026.11.20 遇见的女孩";
    $("envelope-hint").textContent = cfg.loveLetter?.envelopeHint || "轻点玫瑰火漆印，拆开我的心动来信";
    $("letter-salutation").textContent = cfg.loveLetter?.salutation || `${name}：`;
    $("letter-closing").textContent = cfg.loveLetter?.closing || "";
    $("letter-signature").textContent = cfg.senderName || "满眼都是你的我";
    $("letter-date").textContent = cfg.loveLetter?.dateText || "2027 年 1 月 1 日 · 零点浪漫寄出";

    $("footer-meta").textContent = `Since ${cfg.anniversaryLabel || "2026.11.20"} · For ${name} · By ${cfg.senderName || "满眼都是你的我"}`;
  }

  // ==================== 2. 开场礼物幕布 & 音乐控制 ====================
  function setupOpeningAndAudio() {
    const gate = $("opening-gate");
    const openBtn = $("open-gift-btn");
    const musicBtn = $("music-toggle");
    const musicLabel = $("music-label");

    if (window.AudioEngine) {
      window.AudioEngine.onChange(({ isPlaying, label }) => {
        musicBtn.classList.toggle("is-playing", isPlaying);
        const shortLabel = label.split("·")[0].trim().slice(0, 8);
        musicLabel.textContent = isPlaying ? shortLabel : "静音中";
        musicBtn.title = isPlaying ? `正在播放：${label}（点击暂停）` : "点击播放背景音乐";
      });
    }

    openBtn.addEventListener("click", async () => {
      gate.classList.add("is-opened");
      document.body.classList.remove("is-locked");

      if (window.AudioEngine) {
        await window.AudioEngine.startMusic();
        window.AudioEngine.playChime();
      }
      if (window.FireworksEngine) {
        window.FireworksEngine.launchHeart(window.innerWidth * 0.5, window.innerHeight * 0.28);
        setTimeout(() => window.FireworksEngine.launchSalvo(4), 300);
      }
      if (window.ConfettiFX) {
        window.ConfettiFX.burst(window.innerWidth / 2, window.innerHeight * 0.42, 72);
      }
    });

    musicBtn.addEventListener("click", async () => {
      if (!window.AudioEngine) return;
      const playing = await window.AudioEngine.toggleMusic();
      showToast(playing ? "🎵 浪漫星河旋律已开启" : "🔇 背景音乐已暂停");
    });
  }

  // ==================== 3. 2027 跨年倒计时 + 零点盛典 + 11.20 相识计时 ====================
  function setupCountdownAndTimers() {
    const targetMs = new Date(cfg.targetDate || "2027-01-01T00:00:00+08:00").getTime();
    const anniversaryMs = new Date((cfg.anniversaryDate || "2026-11-20") + "T00:00:00+08:00").getTime();

    const countdownGrid = $("countdown-grid");
    const celebrationBanner = $("celebration-banner");
    const previewBtn = $("preview-midnight-btn");
    const heroBadgeText = $("hero-badge-text");
    const heroHeadline = $("hero-headline");
    const heroSubtitle = $("hero-subtitle");

    let previewMode = false;
    let midnightReached = false;
    const ageText = cfg.birthdayAge ? `${cfg.birthdayAge} 岁` : "";

    function applyHeroMode(isCelebration) {
      countdownGrid.hidden = isCelebration;
      celebrationBanner.hidden = !isCelebration;

      if (isCelebration) {
        heroBadgeText.textContent = cfg.hero?.celebrationBadge || "✨ 2027.01.01 · 新年快乐 & 生日快乐 ✨";
        heroHeadline.textContent = cfg.hero?.celebrationTitle || `2027 新年快乐，${ageText}生日快乐！`;
        heroSubtitle.textContent = cfg.hero?.celebrationSubtitle || "";
      } else {
        heroBadgeText.textContent = cfg.hero?.countdownBadge || "2026.11.20 相遇 → 一起迎来的第一个跨年 & 生日";
        heroHeadline.textContent = `2027 跨年 & ${ageText}生日倒计时`;
        heroSubtitle.textContent = cfg.hero?.countdownSubtitle || "";
      }

      if (window.FireworksEngine) {
        window.FireworksEngine.setCelebrationMode(isCelebration);
      }
    }

    function triggerMidnightSpectacle() {
      applyHeroMode(true);
      if (window.ConfettiFX) window.ConfettiFX.celebrationShower();
      if (window.AudioEngine) window.AudioEngine.playBlowOut();
      if (window.FireworksEngine) {
        window.FireworksEngine.launchSalvo(7);
        setTimeout(() => window.FireworksEngine.launchHeart(), 700);
      }
    }

    previewBtn.addEventListener("click", () => {
      if (midnightReached) {
        triggerMidnightSpectacle();
        showToast("💖 2027 浪漫零点烟花为你再次点亮！");
        return;
      }

      previewMode = !previewMode;
      if (previewMode) {
        previewBtn.textContent = "⏳ 返回实时倒计时";
        triggerMidnightSpectacle();
        showToast("✨ 正在提前预览 2027 零点浪漫盛典");
      } else {
        previewBtn.textContent = "✨ 提前预览零点浪漫盛典";
        applyHeroMode(false);
        showToast("⏳ 已切换回实时跨年倒计时");
      }
    });

    $("hero-heart-firework-btn").addEventListener("click", (e) => {
      spawnTapHeart(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
      if (window.FireworksEngine) {
        window.FireworksEngine.launchHeart();
        setTimeout(() => window.FireworksEngine.launchHeart(), 280);
      }
      if (window.AudioEngine) window.AudioEngine.playChime();
    });

    function tick() {
      const now = Date.now();
      const diff = targetMs - now;

      if (diff <= 0) {
        if (!midnightReached) {
          midnightReached = true;
          previewMode = false;
          previewBtn.textContent = "💖 再放一场零点浪漫烟花";
          triggerMidnightSpectacle();
        }
      } else if (!previewMode) {
        const totalSec = Math.floor(diff / 1000);
        const days = Math.floor(totalSec / 86400);
        const hours = Math.floor((totalSec % 86400) / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;

        $("cd-days").textContent = pad2(days);
        $("cd-hours").textContent = pad2(hours);
        $("cd-minutes").textContent = pad2(mins);
        $("cd-seconds").textContent = pad2(secs);
      }

      // 2026.11.20 相识相伴计时
      if (!Number.isNaN(anniversaryMs)) {
        const loveDiff = Math.max(0, now - anniversaryMs);
        const totalSec = Math.floor(loveDiff / 1000);
        const days = Math.floor(totalSec / 86400);
        const hours = Math.floor((totalSec % 86400) / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;

        $("love-days").textContent = String(days);
        $("love-hms").textContent = `${pad2(hours)}时${pad2(mins)}分${pad2(secs)}秒`;
      }
    }

    tick();
    setInterval(tick, 1000);
  }

  // ==================== 4. 沉浸星空烟花模式 ====================
  function setupSkyMode() {
    const skyBtn = $("sky-mode-btn");
    const hud = $("sky-mode-hud");
    const exitBtn = $("exit-sky-mode-btn");
    const heartBtn = $("launch-heart-btn");
    const salvoBtn = $("launch-salvo-btn");

    function enterSkyMode() {
      document.body.classList.add("sky-mode");
      hud.hidden = false;
      if (window.FireworksEngine) {
        window.FireworksEngine.launchHeart();
        setTimeout(() => window.FireworksEngine.launchSalvo(4), 350);
      }
    }

    function exitSkyMode() {
      document.body.classList.remove("sky-mode");
      hud.hidden = true;
    }

    skyBtn.addEventListener("click", enterSkyMode);
    exitBtn.addEventListener("click", exitSkyMode);
    heartBtn.addEventListener("click", () => window.FireworksEngine && window.FireworksEngine.launchHeart());
    salvoBtn.addEventListener("click", () => window.FireworksEngine && window.FireworksEngine.launchSalvo(6));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.body.classList.contains("sky-mode")) {
        exitSkyMode();
      }
    });
  }

  // ==================== 5. 互动生日蛋糕 & 吹蜡烛 ====================
  function setupBirthdayCake() {
    const stage = document.querySelector(".cake-stage");
    const wishInput = $("wish-input");
    const sendWishBtn = $("send-wish-btn");
    const chipsWrap = $("quick-wish-chips");
    const blowBtn = $("blow-candles-btn");
    const micBtn = $("mic-blow-btn");
    const micMeter = $("mic-meter");
    const micBarFill = $("mic-bar-fill");
    const micStatus = $("mic-status");
    const blowActions = $("blow-actions");
    const blownResult = $("blown-result");
    const relightBtn = $("relight-btn");

    (cfg.cake?.quickWishes || []).forEach((w) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "wish-chip";
      chip.textContent = w;
      chip.addEventListener("click", () => {
        wishInput.value = w;
        sendWish();
      });
      chipsWrap.appendChild(chip);
    });

    function sendWish() {
      const text = wishInput.value.trim();
      if (!text) {
        showToast("先写下一个属于你的小愿望吧 ♥");
        wishInput.focus();
        return;
      }
      launchWishLantern(text);
      wishInput.value = "";
      if (window.AudioEngine) window.AudioEngine.playChime();
      if (window.FireworksEngine) window.FireworksEngine.launchHeart();
      showToast("🏮 星愿已乘着晚风飞进 2027 玫瑰星河啦！");
    }

    sendWishBtn.addEventListener("click", sendWish);
    wishInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sendWish();
      }
    });

    function extinguishCandles() {
      if (stage.classList.contains("is-blown")) return;
      stage.classList.add("is-blown");
      blowActions.hidden = true;
      micMeter.hidden = true;
      blownResult.hidden = false;

      if (window.AudioEngine) {
        window.AudioEngine.stopMicBlowDetection();
        window.AudioEngine.playBlowOut();
      }
      if (window.ConfettiFX) {
        window.ConfettiFX.celebrationShower();
      }
      if (window.FireworksEngine) {
        window.FireworksEngine.launchHeart();
        setTimeout(() => window.FireworksEngine.launchSalvo(5), 280);
      }
      showToast("🎂 生日快乐！愿 2027 所有的偏爱和好运都奔向你 ♥");
    }

    blowBtn.addEventListener("click", extinguishCandles);

    micBtn.addEventListener("click", () => {
      if (!window.AudioEngine) return;
      if (window.AudioEngine.isMicActive()) {
        window.AudioEngine.stopMicBlowDetection();
        micMeter.hidden = true;
        micBtn.textContent = "🎙️ 对着麦克风吹气";
        return;
      }

      micMeter.hidden = false;
      micBarFill.style.width = "0%";
      micStatus.textContent = "已开启吹气感应，请靠近手机/电脑麦克风轻轻吹气～";
      micBtn.textContent = "停止麦克风感应";

      window.AudioEngine.startMicBlowDetection(
        (level) => {
          micBarFill.style.width = `${Math.round(level)}%`;
          if (level > 45) {
            micStatus.textContent = "再加一点点气，烛火马上就吹灭啦！💨";
          }
        },
        () => {
          micBtn.textContent = "🎙️ 对着麦克风吹气";
          extinguishCandles();
        },
        (errMsg) => {
          micMeter.hidden = true;
          micBtn.textContent = "🎙️ 对着麦克风吹气";
          showToast(errMsg);
        }
      );
    });

    relightBtn.addEventListener("click", () => {
      stage.classList.remove("is-blown");
      blownResult.hidden = true;
      blowActions.hidden = false;
      if (window.AudioEngine) window.AudioEngine.playChime();
      showToast("🕯️ 蜡烛已重新点亮，可以再许一个心愿哦");
    });
  }

  // ==================== 6. 拍立得心动回忆墙 & Lightbox（支持手机滑动切图） ====================
  function createFallbackSvg(theme, index) {
    const scenes = {
      starlight: `
        <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rg1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2c1033"/><stop offset="100%" stop-color="#692654"/>
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#rg1)"/>
          <circle cx="308" cy="70" r="28" fill="#ffe8c8" opacity="0.92"/>
          <circle cx="320" cy="62" r="24" fill="#35133b"/>
          <g fill="#ffe6f0" opacity="0.88">
            <circle cx="64" cy="54" r="2"/><circle cx="122" cy="86" r="1.6"/><circle cx="186" cy="46" r="2.2"/>
            <circle cx="240" cy="94" r="1.5"/><circle cx="88" cy="134" r="1.4"/><circle cx="352" cy="128" r="2"/>
          </g>
          <path d="M0,235 Q120,192 240,224 T400,210 L400,300 L0,300 Z" fill="#1e0b24"/>
          <circle cx="186" cy="210" r="10" fill="#ffb8d0"/><circle cx="214" cy="206" r="11" fill="#ffd9a8"/>
          <path d="M174,265 Q186,222 198,265 Z" fill="#ffb8d0" opacity="0.9"/>
          <path d="M201,265 Q214,218 227,265 Z" fill="#ffd9a8" opacity="0.9"/>
          <text x="200" y="152" text-anchor="middle" fill="#ffc2d8" font-size="24">♥ 11.20 ♥</text>
        </svg>`,
      sunset: `
        <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rg2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#4e1d4a"/><stop offset="52%" stop-color="#df6492"/><stop offset="100%" stop-color="#ffd0a6"/>
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#rg2)"/>
          <circle cx="200" cy="184" r="56" fill="#fff2d4" opacity="0.88"/>
          <rect x="0" y="210" width="400" height="90" fill="#351332" opacity="0.72"/>
          <ellipse cx="200" cy="228" rx="76" ry="8" fill="#ffe4be" opacity="0.55"/>
          <text x="200" y="102" text-anchor="middle" fill="#fff1f5" font-size="20" opacity="0.88">✦ ♥ ✦</text>
        </svg>`,
      cafe: `
        <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rg3" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#3c152e"/><stop offset="100%" stop-color="#7a2d4e"/>
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#rg3)"/>
          <circle cx="95" cy="70" r="24" fill="#ffd89e" opacity="0.3"/>
          <circle cx="200" cy="54" r="32" fill="#ffb8d0" opacity="0.38"/>
          <circle cx="305" cy="76" r="22" fill="#ffd89e" opacity="0.3"/>
          <rect x="132" y="168" width="54" height="54" rx="12" fill="#fff2ea"/>
          <rect x="214" y="168" width="54" height="54" rx="12" fill="#ffdbe8"/>
          <path d="M150,154 Q158,136 150,122" stroke="#ffe5c4" stroke-width="3" fill="none" opacity="0.78"/>
          <path d="M242,154 Q250,136 242,122" stroke="#ffd2e4" stroke-width="3" fill="none" opacity="0.78"/>
          <rect x="0" y="222" width="400" height="78" fill="#260d1e"/>
        </svg>`,
      ocean: `
        <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rg4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#2c1545"/><stop offset="56%" stop-color="#7d3a70"/><stop offset="100%" stop-color="#ffb8cc"/>
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#rg4)"/>
          <path d="M0,188 Q80,172 160,188 T320,188 T400,182 L400,300 L0,300 Z" fill="#3a1945" opacity="0.86"/>
          <path d="M0,224 Q100,208 200,224 T400,220 L400,300 L0,300 Z" fill="#240e30"/>
          <circle cx="96" cy="78" r="22" fill="#fff0d2" opacity="0.9"/>
          <text x="275" y="102" text-anchor="middle" fill="#ffe0ec" font-size="22" opacity="0.85">♥</text>
        </svg>`,
      autumn: `
        <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rg5" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#481639"/><stop offset="100%" stop-color="#b94872"/>
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#rg5)"/>
          <g fill="#ffd4e2" opacity="0.84">
            <ellipse cx="90" cy="84" rx="14" ry="7" transform="rotate(-24 90 84)"/>
            <ellipse cx="290" cy="110" rx="16" ry="8" transform="rotate(28 290 110)"/>
            <ellipse cx="180" cy="148" rx="12" ry="6" transform="rotate(-14 180 148)"/>
            <ellipse cx="322" cy="202" rx="15" ry="7" transform="rotate(18 322 202)"/>
            <ellipse cx="122" cy="212" rx="13" ry="6" transform="rotate(-35 122 212)"/>
          </g>
          <circle cx="200" cy="150" r="68" fill="#ffe6f0" opacity="0.16"/>
        </svg>`,
      fireworks: `
        <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
          <rect width="400" height="300" fill="#1e0a28"/>
          <g stroke="#ffd49e" stroke-width="2" opacity="0.88">
            <line x1="138" y1="108" x2="138" y2="62"/><line x1="138" y1="108" x2="138" y2="154"/>
            <line x1="138" y1="108" x2="92" y2="108"/><line x1="138" y1="108" x2="184" y2="108"/>
            <line x1="138" y1="108" x2="106" y2="76"/><line x1="138" y1="108" x2="170" y2="140"/>
            <line x1="138" y1="108" x2="170" y2="76"/><line x1="138" y1="108" x2="106" y2="140"/>
          </g>
          <g stroke="#ff82b0" stroke-width="2" opacity="0.92">
            <line x1="274" y1="132" x2="274" y2="90"/><line x1="274" y1="132" x2="274" y2="174"/>
            <line x1="274" y1="132" x2="232" y2="132"/><line x1="274" y1="132" x2="316" y2="132"/>
            <line x1="274" y1="132" x2="244" y2="102"/><line x1="274" y1="132" x2="304" y2="162"/>
            <line x1="274" y1="132" x2="304" y2="102"/><line x1="274" y1="132" x2="244" y2="162"/>
          </g>
          <text x="200" y="246" text-anchor="middle" fill="#ffe6f0" font-size="32" font-weight="700" letter-spacing="6">♥ 2027 ♥</text>
        </svg>`
    };
    const keys = Object.keys(scenes);
    return scenes[theme] || scenes[keys[index % keys.length]];
  }

  function setupMemoriesGallery() {
    const grid = $("polaroid-grid");
    const memories = cfg.memories || [];
    const tilts = [-2.2, 1.8, -1.5, 2.0, -1.9, 1.4];

    const lightbox = $("lightbox");
    const lightboxCard = $("lightbox-card");
    const lightboxMedia = $("lightbox-media");
    let currentIdx = 0;
    const loadedState = new Map();

    memories.forEach((item, idx) => {
      const card = document.createElement("article");
      card.className = "polaroid-card";
      card.style.setProperty("--tilt", `${tilts[idx % tilts.length]}deg`);
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `查看回忆：${item.title}`);

      const photoWrap = document.createElement("div");
      photoWrap.className = "polaroid-photo-wrap";

      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.title;
      img.loading = "lazy";

      img.addEventListener("load", () => loadedState.set(item.id, true));
      img.addEventListener("error", () => {
        loadedState.set(item.id, false);
        photoWrap.innerHTML = `
          <div class="photo-fallback-art">
            ${createFallbackSvg(item.fallbackTheme, idx)}
            <span class="photo-replace-badge">放入 photos/photo-${idx + 1}.jpg 替换</span>
          </div>
        `;
      });

      photoWrap.appendChild(img);

      card.innerHTML = `
        <div class="polaroid-meta">
          <span>${escapeHtml(item.date)}</span>
          <span>♥ ${escapeHtml(item.location)}</span>
        </div>
        <h3 class="polaroid-title">${escapeHtml(item.title)}</h3>
        <p class="polaroid-caption">${escapeHtml(item.caption)}</p>
      `;
      card.prepend(photoWrap);

      const openDetail = () => openLightbox(idx);
      card.addEventListener("click", openDetail);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDetail();
        }
      });

      grid.appendChild(card);
    });

    function openLightbox(idx) {
      currentIdx = (idx + memories.length) % memories.length;
      const item = memories[currentIdx];
      if (!item) return;

      lightboxMedia.innerHTML = "";
      if (loadedState.get(item.id) === false) {
        lightboxMedia.innerHTML = createFallbackSvg(item.fallbackTheme, currentIdx);
      } else {
        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.title;
        img.onerror = () => {
          loadedState.set(item.id, false);
          lightboxMedia.innerHTML = createFallbackSvg(item.fallbackTheme, currentIdx);
        };
        lightboxMedia.appendChild(img);
      }

      $("lightbox-date").textContent = item.date;
      $("lightbox-location").textContent = item.location;
      $("lightbox-title").textContent = item.title;
      $("lightbox-caption").textContent = item.caption;
      lightbox.hidden = false;
    }

    function closeLightbox() {
      lightbox.hidden = true;
    }

    $("lightbox-close").addEventListener("click", closeLightbox);
    $("lightbox-backdrop").addEventListener("click", closeLightbox);
    $("lightbox-prev").addEventListener("click", () => openLightbox(currentIdx - 1));
    $("lightbox-next").addEventListener("click", () => openLightbox(currentIdx + 1));

    // 移动端 Lightbox 支持手指左右滑动切换照片
    let touchStartX = 0;
    lightboxCard.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    lightboxCard.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 48) {
        openLightbox(dx < 0 ? currentIdx + 1 : currentIdx - 1);
      }
    }, { passive: true });

    document.addEventListener("keydown", (e) => {
      if (lightbox.hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(currentIdx - 1);
      if (e.key === "ArrowRight") openLightbox(currentIdx + 1);
    });
  }

  // ==================== 7. 火漆印情书 & 打字机特效 ====================
  function setupLoveLetter() {
    const wrapper = $("envelope-wrapper");
    const openBtn = $("open-envelope-btn");
    const paper = $("letter-paper");
    const bodyEl = $("letter-body");
    const footerEl = $("letter-footer");
    const skipBtn = $("skip-typewriter-btn");
    const closeBtn = $("close-letter-btn");

    const paragraphs = cfg.loveLetter?.paragraphs || [];
    let typingTimer = null;
    let isTyping = false;

    function finishTypingImmediately() {
      if (typingTimer) {
        clearTimeout(typingTimer);
        typingTimer = null;
      }
      isTyping = false;
      bodyEl.innerHTML = paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
      footerEl.hidden = false;
      skipBtn.hidden = true;
    }

    function startTypewriter() {
      bodyEl.innerHTML = "";
      footerEl.hidden = true;
      skipBtn.hidden = false;
      isTyping = true;

      let pIdx = 0;
      let charIdx = 0;
      let currentP = null;
      const cursor = document.createElement("span");
      cursor.className = "typing-cursor";

      function step() {
        if (!isTyping) return;
        if (pIdx >= paragraphs.length) {
          cursor.remove();
          isTyping = false;
          footerEl.hidden = false;
          skipBtn.hidden = true;
          return;
        }

        if (!currentP) {
          currentP = document.createElement("p");
          bodyEl.appendChild(currentP);
        }

        const text = paragraphs[pIdx];
        if (charIdx < text.length) {
          currentP.textContent = text.slice(0, charIdx + 1);
          currentP.appendChild(cursor);
          charIdx += 1;
          const delay = /[，。！？、；：—]/.test(text[charIdx - 1]) ? 115 : 36;
          typingTimer = setTimeout(step, delay);
        } else {
          currentP.textContent = text;
          pIdx += 1;
          charIdx = 0;
          currentP = null;
          typingTimer = setTimeout(step, 320);
        }
      }

      step();
    }

    openBtn.addEventListener("click", () => {
      wrapper.classList.add("is-opening");
      if (window.AudioEngine) window.AudioEngine.playChime();

      setTimeout(() => {
        wrapper.hidden = true;
        wrapper.classList.remove("is-opening");
        paper.hidden = false;
        startTypewriter();
      }, 520);
    });

    skipBtn.addEventListener("click", finishTypingImmediately);

    closeBtn.addEventListener("click", () => {
      if (typingTimer) clearTimeout(typingTimer);
      isTyping = false;
      paper.hidden = true;
      wrapper.hidden = false;
    });
  }

  // ==================== 8. 恋爱特权盲盒券 & 2027 四季约定 ====================
  function setupCouponsAndWishes() {
    const coupons = cfg.coupons || [];
    const grid = $("coupons-grid");
    const counter = $("coupons-counter");
    const revealAllBtn = $("reveal-all-coupons-btn");

    let claimedSet = new Set();
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.coupons) || "[]");
      if (Array.isArray(saved)) claimedSet = new Set(saved);
    } catch (_) {}

    function saveCoupons() {
      try {
        localStorage.setItem(STORAGE_KEYS.coupons, JSON.stringify([...claimedSet]));
      } catch (_) {}
      counter.textContent = `已拆开 ${claimedSet.size} / ${coupons.length} 份偏爱盲盒`;
    }

    coupons.forEach((c) => {
      const card = document.createElement("div");
      card.className = "coupon-card" + (claimedSet.has(c.id) ? " is-claimed" : "");
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `拆开恋爱盲盒 ${c.code}`);

      card.innerHTML = `
        <div class="coupon-inner">
          <div class="coupon-face coupon-front">
            <span class="coupon-mystery-code">${escapeHtml(c.code)}</span>
            <span class="coupon-mystery-icon">💝</span>
            <span class="coupon-mystery-label">专属偏爱盲盒</span>
            <span class="coupon-mystery-tap">轻点翻转签收</span>
          </div>
          <div class="coupon-face coupon-back">
            <div class="coupon-back-top">
              <span class="coupon-icon">${escapeHtml(c.icon)}</span>
              <span class="coupon-tag">${escapeHtml(c.tag)}</span>
            </div>
            <div>
              <h3 class="coupon-title">${escapeHtml(c.title)}</h3>
              <p class="coupon-desc">${escapeHtml(c.desc)}</p>
            </div>
            <span class="coupon-stamp">已签收 · 只对你有效</span>
          </div>
        </div>
      `;

      const claim = () => {
        if (claimedSet.has(c.id)) {
          showToast(`🎟️「${c.title}」已放进你的口袋，随时找我兑换 ♥`);
          return;
        }
        claimedSet.add(c.id);
        card.classList.add("is-claimed");
        saveCoupons();

        if (window.AudioEngine) window.AudioEngine.playChime();
        if (window.ConfettiFX) {
          const rect = card.getBoundingClientRect();
          window.ConfettiFX.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 42);
        }
        showToast(`💖 恭喜签收：${c.title}！`);
      };

      card.addEventListener("click", claim);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          claim();
        }
      });

      grid.appendChild(card);
    });

    saveCoupons();

    revealAllBtn.addEventListener("click", () => {
      const cards = grid.querySelectorAll(".coupon-card");
      coupons.forEach((c, i) => {
        setTimeout(() => {
          if (!claimedSet.has(c.id)) {
            claimedSet.add(c.id);
            cards[i]?.classList.add("is-claimed");
            saveCoupons();
          }
        }, i * 100);
      });
      if (window.ConfettiFX) window.ConfettiFX.celebrationShower();
      if (window.AudioEngine) window.AudioEngine.playBlowOut();
      showToast("💖 全部 2027 恋爱偏爱特权已一键签收！");
    });

    // ---- 2027 四季约定清单 ----
    const wishesList = $("wishes-list");
    const wishesProgress = $("wishes-progress");
    const addForm = $("add-wish-form");
    const newInput = $("new-bucket-input");

    let wishes = [];
    try {
      const savedWishes = JSON.parse(localStorage.getItem(STORAGE_KEYS.wishes) || "null");
      if (Array.isArray(savedWishes) && savedWishes.length > 0) {
        wishes = savedWishes;
      } else {
        wishes = (cfg.wishes2027 || []).map((w) => ({ ...w }));
      }
    } catch (_) {
      wishes = (cfg.wishes2027 || []).map((w) => ({ ...w }));
    }

    function saveWishes() {
      try {
        localStorage.setItem(STORAGE_KEYS.wishes, JSON.stringify(wishes));
      } catch (_) {}
    }

    function renderWishes() {
      wishesList.innerHTML = "";
      let litCount = 0;

      wishes.forEach((item) => {
        if (item.done) litCount += 1;
        const li = document.createElement("li");
        li.className = "wish-item" + (item.done ? " is-lit" : "");
        li.innerHTML = `
          <span class="wish-star-btn" aria-hidden="true">${item.done ? "♥" : "♡"}</span>
          <span class="wish-item-text">${escapeHtml(item.text)}</span>
        `;
        li.addEventListener("click", () => {
          item.done = !item.done;
          saveWishes();
          renderWishes();
          if (item.done) {
            if (window.AudioEngine) window.AudioEngine.playChime();
            launchWishLantern(item.text);
          }
        });
        wishesList.appendChild(li);
      });

      wishesProgress.textContent = `${litCount} / ${wishes.length} 已点亮`;
    }

    addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = newInput.value.trim();
      if (!val) return;
      wishes.push({ id: "custom_" + Date.now(), text: val, done: true });
      newInput.value = "";
      saveWishes();
      renderWishes();
      launchWishLantern(val);
      if (window.AudioEngine) window.AudioEngine.playChime();
      showToast("♥ 新约定已点亮并加入我们的 2027 清单！");
    });

    renderWishes();
  }

  // ==================== 9. 滚动渐显 + 移动端底部导航高亮 + 页脚烟花 ====================
  function setupRevealNavAndFooter() {
    const revealSections = document.querySelectorAll(".reveal-section");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08 }
      );
      revealSections.forEach((s) => io.observe(s));
    } else {
      revealSections.forEach((s) => s.classList.add("is-visible"));
    }

    // 移动端底部导航栏跟随滚动高亮当前章节
    const mobileNavItems = document.querySelectorAll(".mobile-nav-item");
    const trackedSections = ["hero", "cake", "memories", "letter", "gifts"]
      .map((id) => $(id))
      .filter(Boolean);

    if ("IntersectionObserver" in window && mobileNavItems.length > 0) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              mobileNavItems.forEach((a) => {
                a.classList.toggle("is-active", a.dataset.section === id);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
      );
      trackedSections.forEach((sec) => navObserver.observe(sec));
    }

    $("footer-finale-btn").addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.FireworksEngine) {
        window.FireworksEngine.launchHeart();
        setTimeout(() => window.FireworksEngine.launchSalvo(7), 260);
      }
      if (window.ConfettiFX) window.ConfettiFX.celebrationShower();
      if (window.AudioEngine) window.AudioEngine.playBlowOut();
    });
  }

  // ==================== 启动初始化 ====================
  applyConfigTexts();
  setupOpeningAndAudio();
  setupCountdownAndTimers();
  setupSkyMode();
  setupBirthdayCake();
  setupMemoriesGallery();
  setupLoveLetter();
  setupCouponsAndWishes();
  setupRevealNavAndFooter();
})();
