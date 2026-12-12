/**
 * snowglobe.js - 高精度冬夜玻璃水晶球 Canvas 渲染与物理飘雪交互
 */

(function () {
  class SnowglobeCanvas {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.theme = window.SNOWGLOBE_THEMES.hearth;
      this.plaqueText = 'WINTER · 2026';
      this.onHotspotClick = options.onHotspotClick || function () {};
      this.onPlaqueClick = options.onPlaqueClick || function () {};

      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = 420;
      this.height = 500;
      this.cx = 210;
      this.cy = 215;
      this.radius = 165;

      this.time = 0;
      this.shakeEnergy = 0;
      this.tiltX = 0;
      this.tiltY = 0;
      this.unlockedIds = new Set();
      this.hoveredHotspot = null;
      this.allUnlocked = false;

      // 4 枚记忆光点在球内的相对坐标
      this.hotspots = [
        { id: 'm1', rx: -0.44, ry: -0.18, label: '01' },
        { id: 'm2', rx: 0.42, ry: -0.30, label: '02' },
        { id: 'm3', rx: -0.36, ry: 0.24, label: '03' },
        { id: 'm4', rx: 0.46, ry: 0.16, label: '04' }
      ];

      this.flakes = [];
      this.ambientStars = [];
      this.smokePuffs = [];

      this.initParticles();
      this.bindEvents();
      this.resize();
      this.loop = this.loop.bind(this);
      requestAnimationFrame(this.loop);
    }

    initParticles() {
      this.flakes = [];
      for (let i = 0; i < 120; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.sqrt(Math.random()) * 0.94;
        this.flakes.push({
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          vx: (Math.random() - 0.5) * 0.002,
          vy: 0.0018 + Math.random() * 0.0038,
          r: 1.0 + Math.random() * 2.4,
          alpha: 0.35 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2
        });
      }

      this.ambientStars = [];
      for (let i = 0; i < 38; i++) {
        const angle = -Math.PI + Math.random() * Math.PI;
        const dist = 0.25 + Math.random() * 0.68;
        this.ambientStars.push({
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 0.05,
          r: 0.6 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 1.2 + Math.random() * 2.2
        });
      }

      this.smokePuffs = [];
      for (let i = 0; i < 7; i++) {
        this.smokePuffs.push({
          progress: i / 7,
          drift: (Math.random() - 0.5) * 0.06
        });
      }
    }

    setTheme(themeId) {
      if (window.SNOWGLOBE_THEMES[themeId]) {
        this.theme = window.SNOWGLOBE_THEMES[themeId];
      }
    }

    setPlaqueText(text) {
      this.plaqueText = (text || 'WINTER · 2026').slice(0, 20);
    }

    setUnlocked(idsSet, allUnlocked) {
      this.unlockedIds = new Set(idsSet);
      this.allUnlocked = !!allUnlocked;
    }

    shake(power = 1.0) {
      this.shakeEnergy = Math.min(2.2, this.shakeEnergy + power * 1.15);
      for (const f of this.flakes) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (0.012 + Math.random() * 0.026) * power;
        f.vx += Math.cos(ang) * spd;
        f.vy += Math.sin(ang) * spd - 0.012 * power;
      }
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const maxByHeight = Math.max(260, Math.round((window.innerHeight - 310) / 1.12));
      const w = Math.max(260, Math.min(rect.width, 400, maxByHeight));
      const h = Math.round(w * 1.12);
      this.width = w;
      this.height = h;
      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';

      this.cx = w / 2;
      this.radius = w * 0.405;
      this.cy = this.radius + w * 0.065;
    }

    getCanvasPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    }

    hitTestHotspot(px, py) {
      const hitR = Math.max(22, this.radius * 0.14);
      for (const hs of this.hotspots) {
        const hx = this.cx + hs.rx * this.radius;
        const hy = this.cy + hs.ry * this.radius + Math.sin(this.time * 2.2 + hs.rx * 5) * 3.5;
        const d = Math.hypot(px - hx, py - hy);
        if (d <= hitR) return hs;
      }
      return null;
    }

    hitTestPlaque(px, py) {
      const baseY = this.cy + this.radius * 0.88;
      const baseH = this.radius * 0.42;
      const halfW = this.radius * 0.62;
      return px >= this.cx - halfW && px <= this.cx + halfW && py >= baseY && py <= baseY + baseH;
    }

    bindEvents() {
      window.addEventListener('resize', () => this.resize());

      let isDragging = false;
      let lastX = 0;

      this.canvas.addEventListener('pointerdown', (e) => {
        const pt = this.getCanvasPoint(e);
        const hs = this.hitTestHotspot(pt.x, pt.y);
        if (hs) {
          this.onHotspotClick(hs.id);
          return;
        }
        if (this.hitTestPlaque(pt.x, pt.y)) {
          this.onPlaqueClick();
          return;
        }
        isDragging = true;
        lastX = pt.x;
      });

      this.canvas.addEventListener('pointermove', (e) => {
        const pt = this.getCanvasPoint(e);
        const hs = this.hitTestHotspot(pt.x, pt.y);
        this.hoveredHotspot = hs ? hs.id : null;
        const overPlaque = this.hitTestPlaque(pt.x, pt.y);
        this.canvas.style.cursor = hs || overPlaque ? 'pointer' : 'grab';

        // 轻微视差倾角
        this.tiltX = ((pt.x - this.cx) / this.width) * 10;
        this.tiltY = ((pt.y - this.cy) / this.height) * 6;

        if (isDragging) {
          const dx = pt.x - lastX;
          lastX = pt.x;
          if (Math.abs(dx) > 4) {
            this.shake(Math.min(0.6, Math.abs(dx) / 36));
          }
        }
      });

      window.addEventListener('pointerup', () => {
        isDragging = false;
      });
    }

    update() {
      this.time += 0.016;
      this.shakeEnergy *= 0.94;
      if (this.shakeEnergy < 0.005) this.shakeEnergy = 0;

      for (const f of this.flakes) {
        // 涡流与重力
        const swirl = this.shakeEnergy * 0.004;
        f.vx += -f.y * swirl + Math.sin(this.time * 1.4 + f.phase) * 0.00018;
        f.vy += f.x * swirl * 0.4 + 0.00022;

        // 阻尼
        f.vx *= 0.975;
        f.vy = Math.min(0.022, f.vy * 0.985 + 0.00012);

        f.x += f.vx;
        f.y += f.vy;

        // 限制在球内
        const dist = Math.hypot(f.x, f.y);
        if (dist > 0.95) {
          if (f.y > 0.55) {
            // 落到底部雪坡后重新从上方飘落
            f.y = -0.78 - Math.random() * 0.16;
            f.x = (Math.random() - 0.5) * 1.1;
            f.vx = (Math.random() - 0.5) * 0.002;
            f.vy = 0.0018 + Math.random() * 0.003;
          } else {
            const nx = f.x / dist;
            const ny = f.y / dist;
            f.x = nx * 0.94;
            f.y = ny * 0.94;
            f.vx *= -0.5;
          }
        }
      }

      for (const s of this.smokePuffs) {
        s.progress += 0.0045;
        if (s.progress > 1) s.progress = 0;
      }
    }

    drawRoundedRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }

    render() {
      const ctx = this.ctx;
      const t = this.theme;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, this.width, this.height);

      const shakeOffsetX = Math.sin(this.time * 38) * this.shakeEnergy * 5.5;
      const shakeOffsetY = Math.cos(this.time * 31) * this.shakeEnergy * 2.5;
      const cx = this.cx + shakeOffsetX;
      const cy = this.cy + shakeOffsetY;
      const R = this.radius;

      // 1. 球体外部氛围柔光
      const outerGlow = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, R * 1.28);
      outerGlow.addColorStop(0, t.ambientGlow);
      outerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.28, 0, Math.PI * 2);
      ctx.fill();

      // 2. 底座投影
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + R * 1.32, R * 0.72, R * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3. 球体内部世界（裁剪为正圆）
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      // 夜空背景渐变
      const skyGrad = ctx.createLinearGradient(cx, cy - R, cx, cy + R);
      skyGrad.addColorStop(0, t.skyTop);
      skyGrad.addColorStop(0.68, t.skyBottom);
      skyGrad.addColorStop(1, t.groundShadow);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // 极光/暖云柔光
      const nebula = ctx.createRadialGradient(
        cx - R * 0.2 + this.tiltX,
        cy - R * 0.35 + this.tiltY,
        R * 0.08,
        cx,
        cy - R * 0.1,
        R * 0.95
      );
      nebula.addColorStop(0, t.ambientGlow);
      nebula.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = nebula;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // 微光弯月（纯矢量月牙路径，避免背景色差圆斑）
      const moonX = cx - R * 0.48 + this.tiltX * 0.4;
      const moonY = cy - R * 0.52 + this.tiltY * 0.4;
      const mr = R * 0.088;
      ctx.save();
      ctx.fillStyle = t.starTint;
      ctx.shadowColor = t.starTint;
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(moonX, moonY, mr, 0.25 * Math.PI, 1.65 * Math.PI, false);
      ctx.quadraticCurveTo(moonX - mr * 0.18, moonY - mr * 0.08, moonX + Math.cos(0.25 * Math.PI) * mr, moonY + Math.sin(0.25 * Math.PI) * mr);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 球内繁星
      for (const s of this.ambientStars) {
        const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(this.time * s.speed + s.phase));
        ctx.fillStyle = t.starTint;
        ctx.globalAlpha = twinkle * 0.85;
        ctx.beginPath();
        ctx.arc(cx + s.x * R, cy + s.y * R, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 远景雪山剪影
      ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
      ctx.beginPath();
      ctx.moveTo(cx - R, cy + R * 0.42);
      ctx.quadraticCurveTo(cx - R * 0.45, cy + R * 0.08, cx - R * 0.05, cy + R * 0.36);
      ctx.quadraticCurveTo(cx + R * 0.42, cy + R * 0.04, cx + R, cy + R * 0.42);
      ctx.lineTo(cx + R, cy + R);
      ctx.lineTo(cx - R, cy + R);
      ctx.closePath();
      ctx.fill();

      // 雪地起伏坡面
      const groundGrad = ctx.createLinearGradient(cx, cy + R * 0.32, cx, cy + R);
      groundGrad.addColorStop(0, t.groundTop);
      groundGrad.addColorStop(1, t.groundShadow);
      ctx.fillStyle = groundGrad;
      ctx.beginPath();
      ctx.moveTo(cx - R, cy + R * 0.48);
      ctx.bezierCurveTo(cx - R * 0.4, cy + R * 0.32, cx + R * 0.35, cy + R * 0.36, cx + R, cy + R * 0.50);
      ctx.lineTo(cx + R, cy + R);
      ctx.lineTo(cx - R, cy + R);
      ctx.closePath();
      ctx.fill();

      // 绘制右侧暖窗小木屋
      this.drawCabin(ctx, cx + R * 0.30, cy + R * 0.45, R * 0.28, t);

      // 绘制中央主圣诞树（带闪烁彩灯）
      this.drawTree(ctx, cx - R * 0.14, cy + R * 0.46, R * 0.56, t);

      // 左侧陪衬小松树
      this.drawMiniTree(ctx, cx - R * 0.56, cy + R * 0.48, R * 0.24, t);

      // 飘雪粒子
      for (const f of this.flakes) {
        ctx.fillStyle = t.snowColor;
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(cx + f.x * R, cy + f.y * R, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 4 枚互动记忆光点
      for (const hs of this.hotspots) {
        const hx = cx + hs.rx * R;
        const hy = cy + hs.ry * R + Math.sin(this.time * 2.2 + hs.rx * 5) * 3.5;
        const unlocked = this.unlockedIds.has(hs.id);
        const hovered = this.hoveredHotspot === hs.id;
        const pulse = 1 + Math.sin(this.time * 3.2 + hs.rx * 8) * 0.16;

        // 外环呼吸光晕
        ctx.save();
        const glowR = (hovered ? 22 : 17) * pulse;
        const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, glowR);
        if (unlocked) {
          g.addColorStop(0, 'rgba(255, 232, 168, 0.95)');
          g.addColorStop(0.5, 'rgba(243, 198, 119, 0.38)');
          g.addColorStop(1, 'rgba(243, 198, 119, 0)');
        } else {
          g.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
          g.addColorStop(0.45, t.ambientGlow);
          g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(hx, hy, glowR, 0, Math.PI * 2);
        ctx.fill();

        // 四角星形态核心
        const coreR = hovered ? 8.5 : 6.8;
        ctx.fillStyle = unlocked ? '#ffe7a3' : '#ffffff';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const rad = i % 2 === 0 ? coreR : coreR * 0.36;
          const a = (i * Math.PI) / 4;
          const px = hx + Math.cos(a) * rad;
          const py = hy + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        // 细圈提示未点亮状态
        if (!unlocked) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(hx, hy, 11 * pulse, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 球体内侧暗角阴影（增加立体景深）
      const innerShadow = ctx.createRadialGradient(cx, cy - R * 0.1, R * 0.62, cx, cy, R);
      innerShadow.addColorStop(0, 'rgba(0,0,0,0)');
      innerShadow.addColorStop(0.86, t.glassTint);
      innerShadow.addColorStop(1, 'rgba(0,0,0,0.34)');
      ctx.fillStyle = innerShadow;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // 玻璃球高光弧线
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.lineWidth = R * 0.038;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.87, -Math.PI * 0.80, -Math.PI * 0.56);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = R * 0.018;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.87, -Math.PI * 0.50, -Math.PI * 0.44);
      ctx.stroke();
      ctx.restore();

      ctx.restore(); // 结束球体内部裁剪

      // 球体边缘精致玻璃勾边
      ctx.strokeStyle = t.glassRim;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // 4. 绘制精致木质底座与黄铜铭牌
      this.drawBase(ctx, cx, cy + R * 0.84, R, t);

      ctx.restore();
    }

    drawTree(ctx, x, baseY, height, t) {
      // 树干
      ctx.fillStyle = '#4a2f22';
      ctx.fillRect(x - height * 0.07, baseY - height * 0.12, height * 0.14, height * 0.14);

      // 三层丰盈松枝
      const tiers = [
        { y: baseY - height * 0.10, w: height * 0.62, h: height * 0.38, c: t.treeColors[0] },
        { y: baseY - height * 0.34, w: height * 0.50, h: height * 0.35, c: t.treeColors[1] },
        { y: baseY - height * 0.56, w: height * 0.36, h: height * 0.34, c: t.treeColors[2] }
      ];

      tiers.forEach((tier) => {
        ctx.fillStyle = tier.c;
        ctx.beginPath();
        ctx.moveTo(x, tier.y - tier.h);
        ctx.quadraticCurveTo(x + tier.w * 0.26, tier.y - tier.h * 0.3, x + tier.w * 0.52, tier.y);
        ctx.quadraticCurveTo(x, tier.y + tier.h * 0.12, x - tier.w * 0.52, tier.y);
        ctx.quadraticCurveTo(x - tier.w * 0.26, tier.y - tier.h * 0.3, x, tier.y - tier.h);
        ctx.closePath();
        ctx.fill();

        // 树枝边缘微积雪
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x - tier.w * 0.44, tier.y - 2);
        ctx.quadraticCurveTo(x, tier.y + tier.h * 0.08, x + tier.w * 0.44, tier.y - 2);
        ctx.stroke();
      });

      // 温暖闪烁灯串
      const lights = [
        [-0.18, -0.22], [0.02, -0.20], [0.20, -0.17],
        [-0.14, -0.42], [0.06, -0.45], [0.16, -0.39],
        [-0.08, -0.64], [0.08, -0.62], [0.0, -0.75]
      ];
      lights.forEach((pt, idx) => {
        const lx = x + pt[0] * height;
        const ly = baseY + pt[1] * height;
        const color = t.ornamentColors[idx % t.ornamentColors.length];
        const glow = 0.55 + 0.45 * Math.sin(this.time * 2.8 + idx * 1.1);
        ctx.save();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10 * glow;
        ctx.globalAlpha = 0.7 + 0.3 * glow;
        ctx.beginPath();
        ctx.arc(lx, ly, 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 树顶闪耀金星
      const topY = baseY - height * 0.92;
      const starPulse = 1 + Math.sin(this.time * 3) * 0.1;
      ctx.save();
      ctx.fillStyle = '#ffe599';
      ctx.shadowColor = '#ffd466';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = (i % 2 === 0 ? 10 : 4.5) * starPulse;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const sx = x + Math.cos(a) * r;
        const sy = topY + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawMiniTree(ctx, x, baseY, height, t) {
      ctx.fillStyle = t.treeColors[0];
      ctx.beginPath();
      ctx.moveTo(x, baseY - height);
      ctx.lineTo(x + height * 0.42, baseY);
      ctx.lineTo(x - height * 0.42, baseY);
      ctx.closePath();
      ctx.fill();
    }

    drawCabin(ctx, x, baseY, size, t) {
      const w = size * 1.15;
      const h = size * 0.72;

      // 烟囱与袅袅白烟
      const chimX = x + w * 0.24;
      const chimY = baseY - h - size * 0.34;
      for (const s of this.smokePuffs) {
        const sy = chimY - s.progress * size * 0.85;
        const sx = chimX + Math.sin(s.progress * 4 + this.time) * 5 + s.drift * size;
        ctx.fillStyle = 'rgba(255, 255, 255, ' + ((1 - s.progress) * 0.34).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(sx, sy, 3 + s.progress * 7, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#533529';
      ctx.fillRect(chimX - 4, chimY, 8, size * 0.35);

      // 屋体
      ctx.fillStyle = t.cabinWall;
      ctx.fillRect(x - w / 2, baseY - h, w, h);

      // 屋顶积雪
      ctx.fillStyle = t.cabinRoof;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.66, baseY - h + 3);
      ctx.lineTo(x, baseY - h - size * 0.46);
      ctx.lineTo(x + w * 0.66, baseY - h + 3);
      ctx.closePath();
      ctx.fill();

      // 温暖透光小窗
      const winSize = size * 0.26;
      ctx.save();
      const winFlicker = 0.88 + Math.sin(this.time * 4.5) * 0.12;
      ctx.fillStyle = t.windowGlow;
      ctx.shadowColor = t.windowGlow;
      ctx.shadowBlur = 16 * winFlicker;
      ctx.fillRect(x - winSize / 2, baseY - h * 0.68, winSize, winSize);
      ctx.restore();

      // 窗格十字线
      ctx.strokeStyle = t.cabinWall;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, baseY - h * 0.68);
      ctx.lineTo(x, baseY - h * 0.68 + winSize);
      ctx.moveTo(x - winSize / 2, baseY - h * 0.68 + winSize / 2);
      ctx.lineTo(x + winSize / 2, baseY - h * 0.68 + winSize / 2);
      ctx.stroke();
    }

    drawBase(ctx, cx, topY, R, t) {
      const topW = R * 1.12;
      const botW = R * 1.38;
      const h = R * 0.44;

      // 梯形立体木底座
      const woodGrad = ctx.createLinearGradient(cx - botW / 2, topY, cx + botW / 2, topY + h);
      woodGrad.addColorStop(0, t.baseWoodBottom);
      woodGrad.addColorStop(0.28, t.baseWoodTop);
      woodGrad.addColorStop(0.72, t.baseWoodTop);
      woodGrad.addColorStop(1, t.baseWoodBottom);

      ctx.fillStyle = woodGrad;
      ctx.beginPath();
      ctx.moveTo(cx - topW / 2, topY);
      ctx.lineTo(cx + topW / 2, topY);
      ctx.lineTo(cx + botW / 2, topY + h);
      ctx.quadraticCurveTo(cx, topY + h + R * 0.08, cx - botW / 2, topY + h);
      ctx.closePath();
      ctx.fill();

      // 底座顶沿金边
      ctx.strokeStyle = 'rgba(255, 224, 175, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - topW / 2 + 4, topY + 2);
      ctx.lineTo(cx + topW / 2 - 4, topY + 2);
      ctx.stroke();

      // 铭牌（全部解锁时自带温柔呼吸金光）
      const pw = R * 0.82;
      const ph = R * 0.21;
      const px = cx - pw / 2;
      const py = topY + h * 0.30;

      ctx.save();
      if (this.allUnlocked) {
        ctx.shadowColor = t.accent;
        ctx.shadowBlur = 14 + Math.sin(this.time * 4) * 5;
      }
      ctx.fillStyle = t.plaqueBg;
      this.drawRoundedRect(ctx, px, py, pw, ph, 6);
      ctx.fill();
      ctx.restore();

      // 铭牌左右小铆钉
      ctx.fillStyle = t.plaqueText;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(px + 9, py + ph / 2, 1.8, 0, Math.PI * 2);
      ctx.arc(px + pw - 9, py + ph / 2, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // 铭牌文字
      ctx.fillStyle = t.plaqueText;
      ctx.font = '600 ' + Math.round(R * 0.082) + 'px "Georgia", "Songti SC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.plaqueText, cx, py + ph / 2 + 0.5);
    }

    loop() {
      this.update();
      this.render();
      requestAnimationFrame(this.loop);
    }
  }

  window.SnowglobeCanvas = SnowglobeCanvas;
})();
