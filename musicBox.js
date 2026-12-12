/**
 * musicBox.js - 零外部依赖 Web Audio API 清脆八音盒引擎
 * 即使导出为离线单文件 HTML，也能随时奏响温暖圣诞八音盒旋律
 */

(function () {
  const NOTE_FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
    C6: 1046.50, D6: 1174.66, E6: 1318.51
  };

  // 轻柔原创感编排：We Wish You a Merry Christmas 八音盒慢版
  const MELODY = [
    ['G4', 0.45], ['C5', 0.45], ['C5', 0.22], ['D5', 0.22], ['C5', 0.22], ['B4', 0.22],
    ['A4', 0.45], ['A4', 0.45], ['A4', 0.45],
    ['D5', 0.45], ['D5', 0.22], ['E5', 0.22], ['D5', 0.22], ['C5', 0.22],
    ['B4', 0.45], ['G4', 0.45], ['G4', 0.45],
    ['E5', 0.45], ['E5', 0.22], ['F5', 0.22], ['E5', 0.22], ['D5', 0.22],
    ['C5', 0.45], ['A4', 0.45], ['G4', 0.22], ['G4', 0.22],
    ['A4', 0.45], ['D5', 0.45], ['B4', 0.45], ['C5', 0.95],
    // 轻柔间奏琶音
    ['E5', 0.35], ['G5', 0.35], ['C6', 0.65], ['G5', 0.35],
    ['A5', 0.35], ['G5', 0.35], ['E5', 0.75]
  ];

  class MusicBoxEngine {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.timer = null;
      this.step = 0;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    }

    playPluck(freq, duration = 1.4, volume = 0.12) {
      const ctx = this.ensureContext();
      if (!ctx || !freq) return;
      const now = ctx.currentTime;

      // 主音：清脆正弦波
      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      // 金属泛音：模拟八音盒钢片光泽
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2.0, now);

      const gain1 = ctx.createGain();
      gain1.gain.setValueAtTime(0.0001, now);
      gain1.gain.exponentialRampToValueAtTime(volume, now + 0.012);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      const gain2 = ctx.createGain();
      gain2.gain.setValueAtTime(0.0001, now);
      gain2.gain.exponentialRampToValueAtTime(volume * 0.22, now + 0.008);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.38);

      osc1.connect(gain1);
      osc2.connect(gain2);
      gain1.connect(ctx.destination);
      gain2.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration * 0.42);
    }

    // 点亮星光或摇晃时的微风铃声
    playChime(type = 'star') {
      const ctx = this.ensureContext();
      if (!ctx) return;
      if (type === 'shake') {
        ['C6', 'E6', 'G5', 'D6'].forEach((n, i) => {
          setTimeout(() => this.playPluck(NOTE_FREQ[n], 0.9, 0.06), i * 65);
        });
      } else if (type === 'unlock') {
        ['C5', 'E5', 'G5', 'C6', 'E6'].forEach((n, i) => {
          setTimeout(() => this.playPluck(NOTE_FREQ[n], 1.5, 0.09), i * 95);
        });
      } else {
        const pool = ['E5', 'G5', 'A5', 'C6', 'D6'];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        this.playPluck(NOTE_FREQ[pick], 1.1, 0.085);
      }
    }

    start() {
      if (this.isPlaying) return;
      if (!this.ensureContext()) return;
      this.isPlaying = true;
      const tick = () => {
        if (!this.isPlaying) return;
        const [note, beats] = MELODY[this.step % MELODY.length];
        this.playPluck(NOTE_FREQ[note], 1.55, 0.11);
        // 偶尔加柔和低音和声
        if (this.step % 4 === 0 && NOTE_FREQ[note]) {
          this.playPluck(NOTE_FREQ[note] * 0.5, 1.9, 0.045);
        }
        this.step = (this.step + 1) % MELODY.length;
        this.timer = setTimeout(tick, beats * 1000);
      };
      tick();
    }

    stop() {
      this.isPlaying = false;
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    }

    toggle() {
      if (this.isPlaying) {
        this.stop();
        return false;
      } else {
        this.start();
        return true;
      }
    }
  }

  window.musicBox = new MusicBoxEngine();
})();
