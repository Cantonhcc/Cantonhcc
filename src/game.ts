// Game shell: canvas sizing, the main loop, scene switching and the
// starlight iris transition used between scenes.
import { ease } from './engine/core';
import { Particles, drawSparkle } from './engine/particles';
import { makeCanvas } from './engine/px';
import { input } from './engine/input';
import { SHARD_COLORS, SPACE } from './art/palette';

export interface Scene {
  update(dt: number): void;
  draw(ctx: CanvasRenderingContext2D): void;
  enter?(): void;
  leave?(): void;
  /** Screen position the iris transition closes on. */
  focus?(): { x: number; y: number };
}

/** The picture broken into small squares of colour, each with somewhere to fly. */
interface Dust {
  n: number;
  size: number;
  tx: Float32Array;
  ty: Float32Array;
  ox: Float32Array;
  oy: Float32Array;
  delay: Float32Array;
  col: string[];
  tint: string[];
  /** One mote in three burns bright like starlight; the rest are plain dust that fades as it flies. */
  bright: Uint8Array;
}

interface Transition {
  style: 'iris' | 'dust';
  phase: 'close' | 'hold' | 'open';
  t: number;
  half: number;
  hold: number;
  mid: () => void;
  cx: number;
  cy: number;
  dust: Dust | null;
}

class Game {
  canvas!: HTMLCanvasElement;
  ctx!: CanvasRenderingContext2D;
  /** Visible game area in game pixels. Changes with the window size. */
  vw = 384;
  vh = 216;
  /** CSS pixels per game pixel. */
  zoom = 3;
  time = 0;
  private dt = 1 / 60;
  scene: Scene | null = null;
  fx = new Particles();
  private tr: Transition | null = null;
  /** True while a panel or dialog is open: the world keeps animating but ignores input. */
  paused = false;
  onResize: (() => void)[] = [];

  init(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    let last = performance.now();
    const frame = (now: number) => {
      const raw = Math.min(0.05, (now - last) / 1000);
      last = now;
      // smooth out uneven frame times so movement does not stutter
      this.dt = this.dt * 0.8 + raw * 0.2;
      this.tick(this.dt);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /** Device pixels per game pixel. Drawing at device resolution lets the camera move in sub-pixel steps without blur. */
  zp = 3;

  resize() {
    const dpr = window.devicePixelRatio || 1;
    const pw = Math.round(window.innerWidth * dpr);
    const ph = Math.round(window.innerHeight * dpr);
    this.zp = Math.max(1, Math.round(Math.min(pw / 230, ph / 215)));
    this.zoom = this.zp / dpr;
    this.vw = pw / this.zp;
    this.vh = ph / this.zp;
    this.canvas.width = pw;
    this.canvas.height = ph;
    this.canvas.style.width = window.innerWidth + 'px';
    this.canvas.style.height = window.innerHeight + 'px';
    document.documentElement.style.setProperty('--zoom', String(this.zoom));
    for (const f of this.onResize) f();
  }
  /** Rounds a camera coordinate to the nearest device pixel so pixel art stays crisp. */
  snap(v: number): number {
    return Math.round(v * this.zp) / this.zp;
  }

  get busy(): boolean {
    return this.tr !== null;
  }

  /** Switch scene behind a closing and reopening ring of starlight. */
  go(next: () => Scene, seconds = 0.5, style: 'iris' | 'dust' = 'iris') {
    if (this.tr) return;
    const f = this.scene?.focus?.() ?? { x: this.vw / 2, y: this.vh / 2 };
    this.tr = {
      style, phase: 'close', t: 0, half: seconds, hold: 0, cx: f.x, cy: f.y, dust: null,
      mid: () => {
        this.scene?.leave?.();
        this.scene = next();
        this.scene.enter?.();
      },
    };
  }
  set(scene: Scene) {
    this.scene?.leave?.();
    this.scene = scene;
    scene.enter?.();
  }

  private tick(dt: number) {
    this.time += dt;
    const ctx = this.ctx;
    ctx.setTransform(this.zp, 0, 0, this.zp, 0, 0);
    ctx.imageSmoothingEnabled = false;
    if (this.scene) {
      this.scene.update(dt);
      this.scene.draw(ctx);
    }
    this.fx.update(dt);
    this.fx.draw(ctx);
    if (this.tr) this.drawTransition(dt);
    input.endFrame();
  }

  private drawTransition(dt: number) {
    const tr = this.tr!;
    const ctx = this.ctx;
    if (tr.style === 'dust') {
      document.body.classList.add('veil');
      this.drawDust(dt);
      if (!this.tr) document.body.classList.remove('veil');
      return;
    }
    const max = Math.hypot(this.vw, this.vh);
    let radius = 0;
    if (tr.phase === 'close') {
      tr.t += dt;
      radius = max * (1 - ease(Math.min(1, tr.t / tr.half)));
      if (tr.t >= tr.half) {
        tr.phase = 'hold';
        radius = 0;
      }
    } else if (tr.phase === 'hold') {
      // The screen is fully dark. Swap scenes now, then give the new scene a few
      // hidden frames to warm up before the iris opens, so nothing stalls in view.
      tr.hold++;
      if (tr.hold === 2) {
        tr.mid();
      } else if (tr.hold >= 7) {
        const f = this.scene?.focus?.() ?? { x: this.vw / 2, y: this.vh / 2 };
        tr.cx = f.x;
        tr.cy = f.y;
        tr.phase = 'open';
        tr.t = 0;
        this.fx.burst(tr.cx, tr.cy, 26, SHARD_COLORS, 90, 0.9);
      }
    } else {
      tr.t += dt;
      radius = max * ease(Math.min(1, tr.t / tr.half));
    }
    ctx.fillStyle = SPACE;
    if (radius <= 0.5) {
      ctx.fillRect(0, 0, this.vw, this.vh);
    } else {
      ctx.beginPath();
      ctx.rect(0, 0, this.vw, this.vh);
      ctx.arc(tr.cx, tr.cy, radius, 0, Math.PI * 2, true);
      ctx.fill('evenodd');
      // a ring of sparkles rides the edge of the iris
      if (radius > 2 && radius < max * 0.8) {
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + this.time * 1.5;
          const x = tr.cx + Math.cos(a) * radius;
          const y = tr.cy + Math.sin(a) * radius;
          if (x > -4 && y > -4 && x < this.vw + 4 && y < this.vh + 4) drawSparkle(ctx, x, y, i % 3 === 0 ? 3 : 2, SHARD_COLORS[i % 4]);
        }
      }
    }
    if (tr.phase === 'open' && tr.t >= tr.half) this.tr = null;
  }

  /** Samples what is on screen right now into a cloud of coloured squares. */
  private makeDust(cx: number, cy: number): Dust {
    const size = 3;
    const cols = Math.ceil(this.vw / size);
    const rows = Math.ceil(this.vh / size);
    const small = makeCanvas(cols, rows);
    const g = small.getContext('2d', { willReadFrequently: true })!;
    g.imageSmoothingEnabled = true;
    g.drawImage(this.canvas, 0, 0, this.canvas.width, this.canvas.height, 0, 0, cols, rows);
    const d = g.getImageData(0, 0, cols, rows).data;
    const n = cols * rows;
    const dust: Dust = {
      n, size, tx: new Float32Array(n), ty: new Float32Array(n), ox: new Float32Array(n), oy: new Float32Array(n),
      delay: new Float32Array(n), col: new Array(n), tint: new Array(n), bright: new Uint8Array(n),
    };
    const far = Math.hypot(this.vw, this.vh);
    const tints = ['#fff7c2', '#ffe27a', '#ffffff', '#9be7ff', '#d5a5e3', '#f3ff97'];
    for (let i = 0; i < n; i++) {
      const x = (i % cols) * size;
      const y = Math.floor(i / cols) * size;
      const away = Math.atan2(y - cy, x - cx) + (Math.random() - 0.5) * 0.9;
      const reach = 30 + Math.random() * Math.random() * 170;
      dust.tx[i] = x;
      dust.ty[i] = y;
      dust.ox[i] = Math.cos(away) * reach + (Math.random() - 0.5) * 14;
      dust.oy[i] = Math.sin(away) * reach - Math.random() * 34;
      dust.bright[i] = Math.random() < 0.3 ? 1 : 0;
      dust.delay[i] = (Math.hypot(x - cx, y - cy) / far) * 0.42 + Math.random() * 0.16;
      dust.col[i] = `rgb(${d[i * 4]},${d[i * 4 + 1]},${d[i * 4 + 2]})`;
      dust.tint[i] = tints[(Math.random() * tints.length) | 0];
    }
    return dust;
  }

  /** The stardust transition: the picture crumbles into drifting motes, then a new one settles out of them. */
  private drawDust(dt: number) {
    const tr = this.tr!;
    const ctx = this.ctx;
    const span = 0.42; // share of the phase each mote spends in flight
    if (tr.phase === 'close') {
      if (!tr.dust) tr.dust = this.makeDust(tr.cx, tr.cy);
      tr.t += dt;
      const u = Math.min(1, tr.t / tr.half);
      ctx.fillStyle = SPACE;
      ctx.fillRect(0, 0, this.vw, this.vh);
      const q = tr.dust;
      for (let i = 0; i < q.n; i++) {
        const k = Math.min(1, Math.max(0, (u - q.delay[i]) / span));
        if (k >= 1) continue;
        const e = k * k;
        const s = q.size * (1 - k * 0.7);
        if (q.bright[i]) {
          if (k > 0.3 && ((i + ((this.time * 20) | 0)) & 3) === 0) continue; // twinkle
          ctx.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
          ctx.fillStyle = k > 0.18 ? q.tint[i] : q.col[i];
        } else {
          ctx.globalAlpha = 1 - k;
          ctx.fillStyle = q.col[i];
        }
        ctx.fillRect(q.tx[i] + q.ox[i] * e, q.ty[i] + q.oy[i] * e, s, s);
      }
      ctx.globalAlpha = 1;
      if (tr.t >= tr.half) tr.phase = 'hold';
    } else if (tr.phase === 'hold') {
      tr.hold++;
      if (tr.hold === 2) tr.mid();
      if (tr.hold >= 7) {
        // the new scene has just been drawn underneath: sample it before covering it
        const f = this.scene?.focus?.() ?? { x: this.vw / 2, y: this.vh / 2 };
        tr.cx = f.x;
        tr.cy = f.y;
        tr.dust = this.makeDust(tr.cx, tr.cy);
        tr.phase = 'open';
        tr.t = 0;
      }
      ctx.fillStyle = SPACE;
      ctx.fillRect(0, 0, this.vw, this.vh);
    } else {
      tr.t += dt;
      const u = Math.min(1, tr.t / tr.half);
      // the real picture fades in underneath as the last motes land
      const cover = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
      ctx.globalAlpha = cover;
      ctx.fillStyle = SPACE;
      ctx.fillRect(0, 0, this.vw, this.vh);
      const q = tr.dust!;
      for (let i = 0; i < q.n; i++) {
        const k = Math.min(1, Math.max(0, (u * 0.84 - q.delay[i] * 0.7) / span));
        if (k <= 0) continue;
        const e = 1 - (1 - k) * (1 - k);
        const s = 1 + (q.size - 1) * e;
        if (q.bright[i]) {
          if (k < 0.7 && ((i + ((this.time * 20) | 0)) & 3) === 0) continue;
          ctx.globalAlpha = Math.min(1, k * 3) * cover;
          ctx.fillStyle = k > 0.78 ? q.col[i] : q.tint[i];
        } else {
          ctx.globalAlpha = k * cover;
          ctx.fillStyle = q.col[i];
        }
        ctx.fillRect(q.tx[i] + q.ox[i] * (1 - e), q.ty[i] + q.oy[i] * (1 - e), s, s);
      }
      ctx.globalAlpha = 1;
      if (tr.t >= tr.half) this.tr = null;
    }
  }
}

export const G = new Game();
