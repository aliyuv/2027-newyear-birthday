/**
 * 双模浪漫音频引擎：
 * 1. 优先加载用户放在 music/bgm.mp3 的自定义歌曲；
 * 2. 若暂未放 mp3，自动无缝启用内置的【浪漫星空八音盒】合成旋律（生日快乐 + 星光琶音），
 *    同时提供烟花、风铃与麦克风吹蜡烛检测。
 */
(function () {
  const cfg = window.CELEBRATION_CONFIG || {};
  const musicCfg = cfg.music || {};

  let audioCtx = null;
  let isPlaying = false;
  let mode = "musicbox"; // "mp3" | "musicbox"
  let mp3Audio = null;
  let mp3Checked = false;
  let mp3Available = false;

  // 八音盒定时器
  let melodyTimer = null;
  let noteStep = 0;

  // 麦克风吹气检测状态
  let micStream = null;
  let micRaf = null;
  let micActive = false;

  // 温柔慢板《生日快乐》+ 星河间奏（音符频率 Hz 与时长 ms）
  const MELODY = [
    // Happy Birthday to You (F 大调温柔八音盒版)
    { f: 523.25, d: 340 }, { f: 523.25, d: 220 }, { f: 587.33, d: 560 }, { f: 523.25, d: 560 }, { f: 698.46, d: 560 }, { f: 659.25, d: 980 },
    { f: 523.25, d: 340 }, { f: 523.25, d: 220 }, { f: 587.33, d: 560 }, { f: 523.25, d: 560 }, { f: 783.99, d: 560 }, { f: 698.46, d: 980 },
    { f: 523.25, d: 340 }, { f: 523.25, d: 220 }, { f: 1046.50, d: 560 }, { f: 880.00, d: 560 }, { f: 698.46, d: 520 }, { f: 659.25, d: 520 }, { f: 587.33, d: 960 },
    { f: 932.33, d: 340 }, { f: 932.33, d: 220 }, { f: 880.00, d: 560 }, { f: 698.46, d: 560 }, { f: 783.99, d: 560 }, { f: 698.46, d: 1180 },
    // 星空八音盒间奏
    { f: 523.25, d: 420 }, { f: 659.25, d: 420 }, { f: 783.99, d: 420 }, { f: 1046.50, d: 680 },
    { f: 880.00, d: 420 }, { f: 783.99, d: 420 }, { f: 698.46, d: 420 }, { f: 659.25, d: 860 },
    { f: 587.33, d: 420 }, { f: 698.46, d: 420 }, { f: 880.00, d: 420 }, { f: 783.99, d: 1020 }
  ];

  function ensureContext() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        audioCtx = new AC();
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playMusicBoxNote(freq, volume) {
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2600, now);

    // 主音 + 八度清脆泛音
    const osc1 = ctx.createOscillator();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.setValueAtTime(0.14, now);

    const vol = volume || 0.085;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(vol * 0.32, now + 0.32);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.65);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.7);
    osc2.stop(now + 1.7);
  }

  function scheduleNextNote() {
    if (!isPlaying || mode !== "musicbox") return;
    const item = MELODY[noteStep % MELODY.length];
    playMusicBoxNote(item.f, 0.08);

    // 每隔几拍加一个极轻的低音和声垫底
    if (noteStep % 4 === 0) {
      playMusicBoxNote(item.f * 0.5, 0.032);
    }

    noteStep += 1;
    melodyTimer = setTimeout(scheduleNextNote, item.d);
  }

  function stopMusicBox() {
    if (melodyTimer) {
      clearTimeout(melodyTimer);
      melodyTimer = null;
    }
  }

  function tryInitMp3() {
    return new Promise((resolve) => {
      if (mp3Checked) {
        resolve(mp3Available);
        return;
      }
      if (!musicCfg.src) {
        mp3Checked = true;
        mp3Available = false;
        resolve(false);
        return;
      }

      const audio = new Audio();
      audio.loop = true;
      audio.volume = 0.55;
      audio.preload = "auto";

      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        mp3Checked = true;
        mp3Available = ok;
        if (ok) {
          mp3Audio = audio;
        }
        resolve(ok);
      };

      audio.addEventListener("canplaythrough", () => done(true), { once: true });
      audio.addEventListener("error", () => done(false), { once: true });

      // 防止某些环境长时间挂起
      setTimeout(() => done(false), 1200);
      audio.src = musicCfg.src;
    });
  }

  async function startMusic() {
    ensureContext();
    const hasMp3 = await tryInitMp3();

    isPlaying = true;
    if (hasMp3 && mp3Audio) {
      mode = "mp3";
      stopMusicBox();
      try {
        await mp3Audio.play();
      } catch (err) {
        // 如果 mp3 播放受阻则回退八音盒
        mode = "musicbox";
        scheduleNextNote();
      }
    } else {
      mode = "musicbox";
      stopMusicBox();
      scheduleNextNote();
    }
    notifyListeners();
  }

  function pauseMusic() {
    isPlaying = false;
    stopMusicBox();
    if (mp3Audio) {
      mp3Audio.pause();
    }
    notifyListeners();
  }

  async function toggleMusic() {
    if (isPlaying) {
      pauseMusic();
    } else {
      await startMusic();
    }
    return isPlaying;
  }

  const listeners = [];
  function notifyListeners() {
    const label = mode === "mp3"
      ? (musicCfg.customTitle || "专属音乐")
      : (musicCfg.title || "星河八音盒");
    listeners.forEach((fn) => fn({ isPlaying, mode, label }));
  }

  // 柔和星光风铃音效
  function playChime() {
    if (!isPlaying) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const notes = [659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => playMusicBoxNote(freq, 0.055), idx * 75);
    });
  }

  // 轻柔远景烟花绽放声
  function playFireworkPop() {
    if (!isPlaying) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 柔和低频砰声
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140 + Math.random() * 45, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  // 吹灭蜡烛的庆祝竖琴滑音
  function playBlowOut() {
    const ctx = ensureContext();
    if (!ctx) return;
    const arp = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5, 1567.98];
    arp.forEach((f, idx) => {
      setTimeout(() => playMusicBoxNote(f, 0.075), idx * 65);
    });
  }

  // 真实麦克风吹气检测
  async function startMicBlowDetection(onLevel, onBlown, onError) {
    if (micActive) {
      stopMicBlowDetection();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      onError && onError("当前浏览器暂不支持麦克风权限，点击“轻触吹灭蜡烛”一样浪漫哦～");
      return;
    }

    try {
      const ctx = ensureContext();
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = ctx.createMediaStreamSource(micStream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      micActive = true;
      let blowEnergy = 0;

      const loop = () => {
        if (!micActive) return;
        analyser.getByteFrequencyData(data);

        // 计算整体气流能量
        let sum = 0;
        const bins = Math.min(48, data.length);
        for (let i = 2; i < bins; i++) {
          sum += data[i];
        }
        const avg = sum / (bins - 2);

        if (avg > 44) {
          blowEnergy = Math.min(100, blowEnergy + 6.5);
        } else {
          blowEnergy = Math.max(0, blowEnergy - 2.2);
        }

        onLevel && onLevel(blowEnergy);

        if (blowEnergy >= 100) {
          stopMicBlowDetection();
          onBlown && onBlown();
          return;
        }
        micRaf = requestAnimationFrame(loop);
      };

      micRaf = requestAnimationFrame(loop);
    } catch (err) {
      stopMicBlowDetection();
      onError && onError("未开启麦克风权限，直接点击“轻触吹灭生日蜡烛”就好啦～");
    }
  }

  function stopMicBlowDetection() {
    micActive = false;
    if (micRaf) {
      cancelAnimationFrame(micRaf);
      micRaf = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((t) => t.stop());
      micStream = null;
    }
  }

  window.AudioEngine = {
    startMusic,
    pauseMusic,
    toggleMusic,
    playChime,
    playFireworkPop,
    playBlowOut,
    startMicBlowDetection,
    stopMicBlowDetection,
    isMicActive: () => micActive,
    onChange(fn) {
      listeners.push(fn);
      notifyListeners();
    }
  };
})();
