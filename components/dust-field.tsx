"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  paintShape,
  paintText,
  scatter,
  type DustShape,
} from "@/lib/dust-shapes";

export const DUST_SHAPE_EVENT = "dust:shape";
export const DUST_STATE_EVENT = "dust:state";

const VERTEX = `
attribute vec2 a_pos; attribute vec2 a_look; uniform vec2 u_size; uniform float u_dpr;
varying float v_alpha; varying float v_soft;
void main() {
  gl_Position = vec4(a_pos.x / u_size.x * 2. - 1., 1. - a_pos.y / u_size.y * 2., 0., 1.);
  gl_PointSize = max(a_look.x * u_dpr, 1.);
  v_alpha = a_look.y; v_soft = a_look.x > 6. ? 0. : .3;
}`;
const FRAGMENT = `
precision mediump float; uniform vec3 u_color; varying float v_alpha; varying float v_soft;
void main() {
  float d = length(gl_PointCoord - .5);
  float a = (1. - smoothstep(v_soft, .5, d)) * v_alpha;
  gl_FragColor = vec4(u_color * a, a);
}`;

const REACH = 120;
const PAD = 40;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function startDust(canvas: HTMLCanvasElement): (() => void) | null {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [name, offset] of [["a_pos", 0], ["a_look", 8]] as const) {
    const slot = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 16, offset);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uSize = gl.getUniformLocation(program, "u_size");
  const uDpr = gl.getUniformLocation(program, "u_dpr");
  const uColor = gl.getUniformLocation(program, "u_color");

  const root = document.documentElement;
  const word = document.querySelector<HTMLElement>("[data-dust-word]");
  const ending = document.querySelector<HTMLElement>("[data-dust-end]");
  const stage = word?.closest<HTMLElement>("[data-dust-stage]") ?? word;

  let width = 0;
  let height = 0;
  let layoutWidth = 0;
  let stageHeight = 1;
  let dark = true;
  let grains = 0; // grains that form pictures; the rest only float
  let total = 0;
  let shape: DustShape = "word";
  let endHome: Float32Array | null = null;
  let endTop = 0;
  let endHeight = 1;
  const homes = new Map<DustShape, Float32Array>();
  let home: Float32Array = new Float32Array(0);
  // x, y, size, alpha for the graphics card, then what only the motion needs.
  let look = new Float32Array(0);
  let vx = new Float32Array(0);
  let vy = new Float32Array(0);
  let seed = new Float32Array(0);
  let rest = new Float32Array(0);

  const paint = (w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) => {
    const sheet = document.createElement("canvas");
    sheet.width = Math.ceil(w);
    sheet.height = Math.ceil(h);
    const ctx = sheet.getContext("2d", { willReadFrequently: true });
    if (ctx) draw(ctx);
    return ctx;
  };

  /** Grain places for an element's text, in page coordinates. */
  const writeOut = (element: HTMLElement) => {
    const box = element.getBoundingClientRect();
    const ctx = paint(box.width + PAD * 2, box.height + PAD * 2, (c) =>
      paintText(c, element, PAD),
    );
    if (!ctx) return null;
    const points = scatter(ctx, grains);
    for (let i = 0; i < grains; i++) {
      points[i * 2] += box.left + window.scrollX - PAD;
      points[i * 2 + 1] += box.top + window.scrollY - PAD;
    }
    return points;
  };

  /** Where every grain belongs, in page coordinates. */
  const homeFor = (name: DustShape) => {
    const saved = homes.get(name);
    if (saved || !word || !stage) return saved ?? home;
    const box = (name === "word" ? word : stage).getBoundingClientRect();
    let left = box.left + window.scrollX;
    let top = box.top + window.scrollY;
    let points: Float32Array;
    if (name === "word") {
      const written = writeOut(word);
      if (!written) return home;
      homes.set(name, written);
      return written;
    } else {
      const size = Math.min(box.height, box.width, 520);
      const ctx = paint(size, size, (c) => paintShape(name, c, size, dark));
      if (!ctx) return home;
      points = scatter(ctx, grains);
      left += (box.width - size) / 2;
      top += (box.height - size) / 2;
    }
    for (let i = 0; i < grains; i++) {
      points[i * 2] += left;
      points[i * 2 + 1] += top;
    }
    homes.set(name, points);
    return points;
  };

  const readTheme = () => {
    dark = root.classList.contains("dark");
    const c = dark ? 0.96 : 0.07;
    gl.uniform3f(uColor, c, c, c);
  };

  const fit = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uSize, width, height);
    gl.uniform1f(uDpr, dpr);
  };

  const build = () => {
    fit();
    layoutWidth = width;
    homes.clear();
    const box = word?.getBoundingClientRect();
    stageHeight = stage ? stage.getBoundingClientRect().bottom + window.scrollY : 1;
    grains = box ? Math.round(clamp((box.width * box.height) / 9, 6500, 26000)) : 0;
    const floating = Math.round(clamp((width * height) / 6500, 60, 260));
    const before = { look, count: Math.min(total, grains) };
    total = grains + floating;
    look = new Float32Array(total * 4);
    vx = new Float32Array(total);
    vy = new Float32Array(total);
    seed = new Float32Array(total);
    rest = new Float32Array(total);
    const fine = box ? clamp(box.height / 95, 1.15, 2.2) : 1.5;
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      const r = Math.random();
      seed[i] = r;
      look[p] = Math.random() * width;
      look[p + 1] = Math.random() * height;
      if (i < grains) {
        look[p + 2] = fine * (0.7 + Math.random() * 0.75);
        rest[i] = 0.55 + Math.random() * 0.45;
      } else {
        const blurred = (i - grains) % 20 === 0; // a few motes near the lens
        look[p + 2] = blurred ? 16 + r * 34 : 1 + r * 1.7;
        rest[i] = blurred ? 0.02 + r * 0.03 : 0.12 + Math.random() * 0.4;
      }
    }
    if (before.count) look.set(before.look.subarray(0, before.count * 4));
    home = homeFor(shape);
    endHome = ending && grains ? writeOut(ending) : null;
    if (ending) {
      const end = ending.getBoundingClientRect();
      endTop = end.top + window.scrollY;
      endHeight = end.height;
    }
  };

  const pointer = { x: -9999, y: -9999, vx: 0, vy: 0, burst: 0 };
  const onMove = (e: PointerEvent) => {
    if (pointer.x > -999) {
      pointer.vx += (e.clientX - pointer.x) * 7;
      pointer.vy += (e.clientY - pointer.y) * 7;
    }
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  };
  const onDown = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.burst = 1;
  };
  const onLeave = () => {
    pointer.x = pointer.y = -9999;
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") onLeave();
  };

  let frame = 0;
  let last = 0;
  let age = 0;
  let scroll = window.scrollY;

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const dt = clamp((now - last) / 1000, 0.001, 0.033);
    last = now;
    age += dt;
    const nextScroll = window.scrollY;
    const moved = nextScroll - scroll;
    scroll = nextScroll;
    const gone = scroll / stageHeight;
    // Near the foot of the page the same grains write the name once more.
    const arrived = (scroll + height - endTop) / endHeight;
    const closing = endHome !== null && gone > 1 && arrived > -1;
    const places = closing && endHome ? endHome : home;
    const reach = pointer.burst ? REACH * 2.4 : REACH;
    const reachSq = reach * reach;
    const drag = Math.exp(-11 * dt);
    const floatDrag = Math.exp(-2.2 * dt);
    pointer.vx = clamp(pointer.vx, -900, 900);
    pointer.vy = clamp(pointer.vy, -900, 900);

    for (let i = 0; i < total; i++) {
      const p = i * 4;
      const r = seed[i];
      const forms = i < grains;
      let held = false;
      if (forms) {
        // Gathers left to right on arrival, crumbles the same way on scroll.
        const along = i / grains;
        held = closing
          ? arrived > 0.3 + along * 0.4 + r * 0.2
          : age > 0.1 + along * 0.55 + r * 0.35 && gone < 0.12 + along * 0.3 + r * 0.32;
        if (!held && look[p + 3] < 0.004 && age > 1.2) {
          // Out of sight: wait just off its place so it can return from there.
          look[p] = places[i * 2] + (r - 0.5) * 260;
          look[p + 1] = places[i * 2 + 1] - scroll - 60 - r * 160;
          vx[i] = vy[i] = 0;
          look[p + 3] = 0;
          continue;
        }
      }
      let x = look[p];
      let y = look[p + 1];
      let ax = 0;
      let ay = 0;
      const phase = r * 628;
      if (held) {
        y -= moved;
        const loose = r > 0.93 ? (r - 0.93) * 330 : 0.7;
        const pull = 46 + r * 50;
        ax = (places[i * 2] + Math.sin(age * 0.9 + phase) * loose - x) * pull;
        ay = (places[i * 2 + 1] - scroll + Math.cos(age * 0.7 + phase * 1.7) * loose - y) * pull;
      } else {
        const depth = forms ? 0.75 : 0.12 + r * 0.4;
        y -= moved * depth;
        const lift = forms ? 260 : 9;
        ax = Math.sin(y * 0.006 + age * 0.35 + phase * 0.02) * lift + lift * 0.4;
        ay = Math.cos(x * 0.005 - age * 0.28 + phase * 0.03) * lift - lift * 0.45;
      }
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const near = dx * dx + dy * dy;
      if (near < reachSq) {
        const d = Math.sqrt(near) + 0.01;
        const f = (1 - d / reach) ** 2;
        const push = f * (held ? 9500 : 900) + pointer.burst * f * 42000;
        ax += (dx / d) * push + pointer.vx * f * 9;
        ay += (dy / d) * push + pointer.vy * f * 9;
      }
      const slow = held ? drag : floatDrag;
      vx[i] = (vx[i] + ax * dt) * slow;
      vy[i] = (vy[i] + ay * dt) * slow;
      x += vx[i] * dt;
      y += vy[i] * dt;
      if (!forms) {
        const m = look[p + 2];
        if (x < -m) x = width + m;
        else if (x > width + m) x = -m;
        if (y < -m) y = height + m;
        else if (y > height + m) y = -m;
      }
      look[p] = x;
      look[p + 1] = y;
      const goal = forms ? (held ? rest[i] : 0) : rest[i] * (0.75 + 0.25 * Math.sin(age + phase));
      look[p + 3] += (goal - look[p + 3]) * (1 - Math.exp(-(held ? 3.2 : 2.4) * dt));
    }
    pointer.burst = 0;
    pointer.vx *= Math.exp(-9 * dt);
    pointer.vy *= Math.exp(-9 * dt);

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferData(gl.ARRAY_BUFFER, look, gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.POINTS, 0, total);
  };

  const play = () => {
    cancelAnimationFrame(frame);
    if (document.hidden) return;
    last = performance.now();
    scroll = window.scrollY;
    frame = requestAnimationFrame(tick);
  };
  const onShape = (e: Event) => {
    if (!word) return;
    shape = (e as CustomEvent<DustShape>).detail;
    home = homeFor(shape);
  };
  let settle = 0;
  const onResize = () => {
    // A phone's address bar sliding away only changes the height.
    if (window.innerWidth === layoutWidth) return fit();
    clearTimeout(settle);
    settle = window.setTimeout(build, 120);
  };
  const setState = (on: boolean) => {
    root.dataset.dust = on ? "on" : "off";
    window.dispatchEvent(new Event(DUST_STATE_EVENT));
  };
  const onLost = () => {
    cancelAnimationFrame(frame);
    setState(false);
  };
  const theme = new MutationObserver(() => {
    const was = dark;
    readTheme();
    if (was === dark) return;
    homes.delete("penguin");
    home = homeFor(shape);
  });

  let stopped = false;
  document.fonts.ready.then(() => {
    if (stopped) return;
    readTheme();
    build();
    setState(true);
    play();
    theme.observe(root, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onLeave, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener(DUST_SHAPE_EVENT, onShape);
    document.addEventListener("visibilitychange", play);
    canvas.addEventListener("webglcontextlost", onLost);
  });

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    clearTimeout(settle);
    theme.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onLeave);
    root.removeEventListener("pointerleave", onLeave);
    window.removeEventListener(DUST_SHAPE_EVENT, onShape);
    document.removeEventListener("visibilitychange", play);
    canvas.removeEventListener("webglcontextlost", onLost);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
}

/** Dust behind every page. Without WebGL or motion, the real heading shows. */
export function DustField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | null = null;
    const apply = () => {
      stop?.();
      stop = still.matches || !ref.current ? null : startDust(ref.current);
      if (!stop) {
        document.documentElement.dataset.dust = "off";
        window.dispatchEvent(new Event(DUST_STATE_EVENT));
      }
    };
    apply();
    still.addEventListener("change", apply);
    return () => {
      still.removeEventListener("change", apply);
      stop?.();
    };
  }, [pathname]);
  return <canvas ref={ref} className="dust-field" aria-hidden="true" />;
}
