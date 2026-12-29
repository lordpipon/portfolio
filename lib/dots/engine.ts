import {
  blinkCursor,
  NOTHING,
  setPose,
  trace,
  type Pose,
  type Shape,
} from "@/lib/dots/casts";
import { readCat, type Cat, type Mood } from "@/lib/dots/cat";
import { textDots } from "@/lib/dots/text";

export type Picture = Exclude<Shape, "pickaxe"> | "word";

export type Dots = {
  /** Turn the name at the top into a picture, or back into the name. */
  show: (picture: Picture) => void;
  stop: () => void;
};

const VERTEX = `
attribute vec4 a_dot; uniform vec2 u_size; uniform float u_dpr;
varying float v_radius; varying float v_box; varying float v_alpha;
void main() {
  gl_Position = vec4(a_dot.x / u_size.x * 2. - 1., 1. - a_dot.y / u_size.y * 2., 0., 1.);
  v_radius = a_dot.z * u_dpr * .5;
  v_box = ceil(v_radius * 2. + 2.);
  gl_PointSize = v_box;
  v_alpha = a_dot.w;
}`;
const FRAGMENT = `
precision highp float; uniform vec3 u_ink;
varying float v_radius; varying float v_box; varying float v_alpha;
void main() {
  float d = length(gl_PointCoord - .5) * v_box;
  float a = clamp(v_radius + .5 - d, 0., 1.) * min(1., v_radius * 2.) * v_alpha;
  gl_FragColor = vec4(u_ink * a, a);
}`;

/** The canvas reaches this far past the screen, so scrolling never shows its edge. */
const SPARE = 220;
const TURN = Math.PI * 2;
const RIPPLE_SPEED = 1050;
const RIPPLE_WIDTH = 96;

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Whatever is made of dots: a word, a picture, the cat. */
type Screen = {
  kind: "word" | "picture" | "item" | "cat";
  element: HTMLElement;
  count: number;
  /** Page coordinates of every dot when nothing pushes it. */
  x: Float32Array;
  y: Float32Array;
  /** How wide each dot may get. */
  room: Float32Array;
  /** For pictures, the spot each dot shows: -1 to 1, or 0 to 1 for the cat. */
  u: Float32Array;
  v: Float32Array;
  /** Seconds each dot waits before it follows a change. */
  late: Float32Array;
  /** How open each dot is, and how open it should be. */
  level: Float32Array;
  goal: Float32Array;
  /** How far each dot is pushed, and how fast it moves. */
  px: Float32Array;
  py: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  left: number;
  top: number;
  width: number;
  height: number;
  /** Letter size for words, otherwise the distance between dots. */
  unit: number;
  /** Size of the hole the pointer makes in it. */
  hole: number;
  on: boolean;
  since: number;
  awake: boolean;
  cat?: Cat;
};

const poses: Record<Shape, (age: number, x: number, y: number) => Pose> = {
  block: (age, x, y) => ({ yaw: 0.68 + age * 0.55 + x * 0.9, pitch: -0.52 + y * 0.3, roll: 0 }),
  penguin: (age, x, y) => ({
    yaw: Math.sin(age * 0.9) * 0.42 + x * 0.8,
    pitch: 0.06 + y * 0.25,
    roll: Math.sin(age * 2.8) * 0.07,
  }),
  terminal: (age, x, y) => ({
    yaw: Math.sin(age * 0.8) * 0.42 + x * 0.5,
    pitch: Math.cos(age * 0.6) * 0.14 + y * 0.3,
    roll: 0,
  }),
  pickaxe: (age, x, y) => ({ yaw: age * 1.1 + x * 0.8, pitch: 0.1 + y * 0.2, roll: Math.sin(age * 1.6) * 0.06 }),
};

export function startDots(
  canvas: HTMLCanvasElement,
  events: {
    ready: () => void;
    lost: () => void;
    /** Somebody pressed the name or a picture. */
    pressed: (x: number, y: number) => void;
  },
): Dots | null {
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
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const slot = gl.getAttribLocation(program, "a_dot");
  gl.enableVertexAttribArray(slot);
  gl.vertexAttribPointer(slot, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uSize = gl.getUniformLocation(program, "u_size");
  const uDpr = gl.getUniformLocation(program, "u_dpr");
  const uInk = gl.getUniformLocation(program, "u_ink");

  const root = document.documentElement;
  const word = document.querySelector<HTMLElement>("[data-dots-word]");
  const ending = document.querySelector<HTMLElement>("[data-dots-end]");
  const stage = word?.closest<HTMLElement>("[data-dots-stage]") ?? null;
  const item = document.querySelector<HTMLElement>("[data-dots-item]");
  const perches = [...document.querySelectorAll<HTMLElement>("[data-dots-cat]")];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let layoutWidth = 0;
  let resized = true;
  let dark = true;
  let screens: Screen[] = [];
  let picture: Picture = "word";
  let shape: Exclude<Shape, "pickaxe"> = "block";
  let catPicture: HTMLImageElement | null = null;

  let points = new Float32Array(4096);
  let drawn = 0;

  let age = 0;
  let scroll = window.scrollY;
  let turnOf = 0;
  /** A machine that cannot keep up gets coarser pictures, never a stutter. */
  let relaxed = false;
  let slow = 0;

  const pointer = { x: 0, y: 0, on: false, mouse: false };
  const hole = { x: 0, y: 0, open: 0 };
  const look = { x: 0, y: 0 };
  const ripples: { x: number; y: number; at: number; force: number }[] = [];
  const mood: Mood = { dark: true, lookX: 0, lookY: 0, blink: 0, leftEar: 0, rightEar: 0, breath: 0 };
  let blinkAt = 3.2;
  let earAt = 5;
  let earLeft = true;
  let calm = 1;

  const ripple = (x: number, y: number, force: number) => {
    ripples.push({ x, y, at: age, force });
    if (ripples.length > 3) ripples.shift();
  };

  const readTheme = () => {
    dark = root.classList.contains("dark");
    mood.dark = dark;
    if (dark) gl.uniform3f(uInk, 0.965, 0.965, 0.955);
    else gl.uniform3f(uInk, 0.07, 0.07, 0.08);
  };

  const makeScreen = (
    kind: Screen["kind"],
    element: HTMLElement,
    count: number,
    unit: number,
    holeSize: number,
  ): Screen => {
    const list = () => new Float32Array(count);
    const box = element.getBoundingClientRect();
    return {
      kind,
      element,
      count,
      x: list(),
      y: list(),
      room: list(),
      u: list(),
      v: list(),
      late: list(),
      level: list(),
      goal: list(),
      px: list(),
      py: list(),
      vx: list(),
      vy: list(),
      left: box.left + window.scrollX,
      top: box.top + window.scrollY,
      width: box.width,
      height: box.height,
      unit,
      hole: holeSize,
      on: false,
      since: 0,
      awake: false,
    };
  };

  /** Fine displays can carry finer dots. */
  const spacing = (wanted: number) => Math.max(wanted, dpr >= 2 ? 2.6 : 3.5);

  const makeWord = (element: HTMLElement) => {
    const size = parseFloat(getComputedStyle(element).fontSize);
    const dots = textDots(element, spacing(size / 41));
    if (!dots) return;
    const screen = makeScreen("word", element, dots.count, size, clamp(size * 0.27, 14, 74));
    screen.x = dots.x;
    screen.y = dots.y;
    screen.room = dots.room;
    const middleX = screen.left + screen.width / 2;
    const middleY = screen.top + screen.height / 2;
    for (let i = 0; i < dots.count; i++)
      screen.late[i] =
        (Math.hypot(dots.x[i] - middleX, dots.y[i] - middleY) / screen.width) * 0.9 +
        Math.random() * 0.05;
    screens.push(screen);
  };

  /** A square of dots in the middle of an element. */
  const makePicture = (kind: "picture" | "item", element: HTMLElement) => {
    const box = element.getBoundingClientRect();
    const size = Math.min(box.width, box.height * 1.04, 560);
    const wanted = spacing(clamp(size / 66, 3.4, 6.4));
    const cells = Math.round(size / wanted);
    const step = size / cells;
    const screen = makeScreen(kind, element, cells * cells, step, clamp(size * 0.13, 22, 52));
    const left = screen.left + (box.width - size) / 2;
    const top = screen.top + (box.height - size) / 2;
    for (let row = 0; row < cells; row++)
      for (let column = 0; column < cells; column++) {
        const i = row * cells + column;
        screen.x[i] = left + (column + 0.5) * step;
        screen.y[i] = top + (row + 0.5) * step;
        screen.u[i] = ((column + 0.5) / cells) * 2 - 1;
        screen.v[i] = ((row + 0.5) / cells) * 2 - 1;
        screen.room[i] = step;
        screen.late[i] = Math.hypot(screen.u[i], screen.v[i]) * 0.3;
      }
    screens.push(screen);
  };

  const makeCat = (element: HTMLElement) => {
    const box = element.getBoundingClientRect();
    if (!catPicture || !box.width) return;
    const columns = Math.round(box.width / spacing(clamp(box.width / 86, 2.7, 4.8)));
    const cat = readCat(catPicture, columns);
    if (!cat) return;
    const step = box.width / columns;
    const rows = Math.floor((box.width * cat.ratio) / step);
    const spots: [number, number][] = [];
    for (let row = 0; row < rows; row++)
      for (let column = 0; column < columns; column++)
        if (cat.covers((column + 0.5) / columns, (row + 0.5) / rows)) spots.push([column, row]);
    const screen = makeScreen("cat", element, spots.length, step, clamp(box.width * 0.085, 18, 36));
    screen.cat = cat;
    screen.height = rows * step;
    spots.forEach(([column, row], i) => {
      screen.u[i] = (column + 0.5) / columns;
      screen.v[i] = (row + 0.5) / rows;
      screen.x[i] = screen.left + (column + 0.5) * step;
      screen.y[i] = screen.top + (row + 0.5) * step;
      screen.room[i] = step;
      screen.late[i] = (1 - screen.v[i]) * 0.55 + Math.abs(screen.u[i] - 0.5) * 0.3;
    });
    screens.push(screen);
  };

  const measure = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, width < 700 ? 3 : 2);
    resized = true;
  };

  const build = () => {
    measure();
    layoutWidth = width;
    const before = screens;
    screens = [];
    if (word) makeWord(word);
    if (stage) makePicture("picture", stage);
    if (item) makePicture("item", item);
    if (ending) makeWord(ending);
    perches.forEach(makeCat);
    // What was already showing stays, instead of appearing all over again.
    for (const screen of screens) {
      const old = before.find((s) => s.element === screen.element && s.kind === screen.kind);
      if (!old) continue;
      screen.on = old.on;
      screen.awake = old.awake;
      screen.since = -10;
    }
    let most = 0;
    for (const screen of screens) most += screen.count;
    points = new Float32Array((most + 6000) * 4);
  };

  // ---- one frame

  let r1 = 0;
  let r1Reach = 1;
  let r1Far = 0;
  let gx = 0;
  let gy = 0;
  let r2 = 0;
  let r2Reach = 1;
  let r2Far = 0;
  let pushX = 0;
  let pushY = 0;
  let squeeze = 1;

  /** How the holes and ripples move a dot that belongs at x, y. */
  const push = (x: number, y: number) => {
    pushX = 0;
    pushY = 0;
    squeeze = 1;
    if (r1 > 0.5) {
      const ax = x - hole.x;
      const ay = y - hole.y;
      const q = ax * ax + ay * ay;
      if (q < r1Far) {
        const d = Math.sqrt(q) + 0.001;
        const out = Math.sqrt(q + r1 * r1 * Math.exp(-q / r1Reach)) - d;
        pushX += (ax / d) * out;
        pushY += (ay / d) * out;
        squeeze *= 0.42 + 0.58 * Math.min(1, d / (r1 * 1.55));
      }
    }
    if (r2 > 0.5) {
      const ax = x - gx;
      const ay = y - gy;
      const q = ax * ax + ay * ay;
      if (q < r2Far) {
        const d = Math.sqrt(q) + 0.001;
        const out = Math.sqrt(q + r2 * r2 * Math.exp(-q / r2Reach)) - d;
        pushX += (ax / d) * out;
        pushY += (ay / d) * out;
        squeeze *= 0.42 + 0.58 * Math.min(1, d / (r2 * 1.55));
      }
    }
    for (let k = 0; k < ripples.length; k++) {
      const ring = ripples[k];
      const old = age - ring.at;
      const ax = x - ring.x;
      const ay = y - ring.y;
      const d = Math.sqrt(ax * ax + ay * ay) + 0.001;
      const q = (d - old * RIPPLE_SPEED) / RIPPLE_WIDTH;
      if (q > 1 || q < -1) continue;
      const bump = (1 - q * q) ** 2 * ring.force * Math.max(0, 1 - old * 0.55);
      pushX += (ax / d) * bump * 17;
      pushY += (ay / d) * bump * 17;
      squeeze *= 1 + bump * 0.5;
    }
  };

  const put = (x: number, y: number, size: number, alpha: number) => {
    const at = drawn * 4;
    if (at + 4 > points.length) return;
    points[at] = x;
    points[at + 1] = y - scroll + SPARE;
    points[at + 2] = size;
    points[at + 3] = alpha;
    drawn++;
  };

  const aimHole = (size: number) => {
    r1 = size * hole.open;
    r1Reach = (r1 * 2.3) ** 2 + 0.01;
    r1Far = (r1 * 4.4) ** 2;
  };

  /** Works out what every dot of a picture should show. */
  const fill = (screen: Screen) => {
    const { count, u, v, goal, kind } = screen;
    if (kind === "cat") {
      const cat = screen.cat;
      if (!cat) return;
      const half = 0.25 / (screen.width / screen.unit);
      for (let i = 0; i < count; i++) {
        const near = v[i] > 0.24 && v[i] < 0.43;
        // The eyes are the smallest detail, so they get a closer look.
        goal[i] = near
          ? (cat.at(u[i] - half, v[i] - half, mood) +
              cat.at(u[i] + half, v[i] - half, mood) +
              cat.at(u[i] - half, v[i] + half, mood) +
              cat.at(u[i] + half, v[i] + half, mood)) /
            4
          : cat.at(u[i], v[i], mood);
      }
      return;
    }
    const shown: Shape = kind === "item" ? "pickaxe" : shape;
    const pose = poses[shown](age, look.x, look.y);
    setPose(pose);
    blinkCursor(age % 1.1 < 0.62);
    const cells = Math.round(Math.sqrt(count));
    const lift = shown === "penguin" ? Math.abs(Math.sin(age * 2.8)) * 0.045 : Math.sin(age * 1.5) * 0.025;
    const parts = relaxed ? 1 : 2;
    const inked = shown !== "terminal";
    const bright = (x: number, y: number) => {
      const light = trace(shown, x, y);
      if (light === NOTHING) return 0;
      return dark ? Math.max(0.03, light) : inked ? 1 - Math.min(1, light) * 0.93 : light;
    };
    // Every other row per frame is plenty: the dots glide to their new size.
    for (let row = turnOf % 2; row < cells; row += 2)
      for (let column = 0; column < cells; column++) {
        const i = row * cells + column;
        if (u[i] * u[i] + v[i] * v[i] > 1.4) continue;
        let sum = 0;
        for (let a = 0; a < parts; a++)
          for (let b = 0; b < parts; b++)
            sum += bright(
              u[i] + ((a + 0.5) / parts - 0.5) * (2 / cells),
              v[i] + lift + ((b + 0.5) / parts - 0.5) * (2 / cells),
            );
        goal[i] = Math.min(1, sum / (parts * parts));
      }
  };

  const wants = (screen: Screen) => {
    if (screen.kind === "word") return screen.element !== word || picture === "word";
    if (screen.kind === "picture") return picture !== "word";
    return true;
  };

  const moveScreen = (screen: Screen, dt: number) => {
    const { count, kind } = screen;
    const above = screen.top + screen.height < scroll - SPARE * 0.5;
    const below = screen.top > scroll + height + SPARE * 0.5;
    if (above || below) {
      if (screen.awake) {
        // Forgets everything, and will open up again the next time.
        screen.awake = false;
        screen.on = false;
        screen.level.fill(0);
        screen.px.fill(0);
        screen.py.fill(0);
        screen.vx.fill(0);
        screen.vy.fill(0);
      }
      return;
    }
    const seen =
      (Math.min(scroll + height, screen.top + screen.height) - Math.max(scroll, screen.top)) /
      Math.min(screen.height, height);
    const first = !screen.awake;
    if (first && seen < 0.3) return;
    const on = wants(screen);
    if (on !== screen.on || first) {
      const appears = on && !screen.on;
      screen.on = on;
      screen.since = age;
      if (first) {
        screen.awake = true;
        if (appears && kind === "word")
          ripple(screen.left + screen.width / 2, screen.top + screen.height / 2, 0.8);
      }
    }
    const isWord = kind === "word";
    if (!isWord && (on || screen.since > age - 0.6)) fill(screen);
    if (!isWord && !on && age - screen.since > 1.2) return;

    aimHole(screen.hole);
    r2 = 0;
    if (isWord && on) {
      // Without a mouse on it, a hole wanders through the name by itself.
      const time = age - screen.since;
      const roam = Math.sin(time * 0.5 - 1.5);
      gx = screen.left + screen.width * (0.5 + 0.47 * roam);
      gy = screen.top + screen.height * (0.56 + 0.17 * Math.sin(time * 1.13));
      r2 = screen.hole * 0.86 * calm * smooth(0.9, 1.9, time);
      r2Reach = (r2 * 2.3) ** 2 + 0.01;
      r2Far = (r2 * 4.4) ** 2;
    }

    const { x, y, room, late, level, goal, px, py, vx, vy } = screen;
    const time = age - screen.since;
    const gain = 1 - Math.exp(-(isWord ? 9 : on ? 15 : 12) * dt);
    const drag = Math.exp(-17 * dt);
    const pull = 235 * dt;
    const scrolled = Math.min(1, scroll / 150);
    // Words breathe: a wave runs through them that spreads and gathers dots.
    const em = screen.unit;
    const kx = TURN / (em * 1.72);
    const ky = TURN / (em * 2.1);
    const sway = isWord ? em * 0.034 : 0;
    const beat = age * 1.15;

    for (let i = 0; i < count; i++) {
      if (time > late[i]) {
        const to = isWord ? (on ? 1 : 0) : on ? goal[i] : 0;
        level[i] += (to - level[i]) * gain;
      }
      let hx = x[i];
      let hy = y[i];
      const open = level[i];
      if (open < 0.004) continue;
      let size: number;
      if (isWord) {
        const bend = Math.sin(hy * ky + age * 0.55) * 1.1;
        const phase = hx * kx - beat + bend;
        const wave = 0.5 - 0.5 * Math.cos(phase);
        size = room[i] * (0.5 + 0.66 * wave) * open;
        hx += Math.sin(phase) * sway;
        hy += Math.sin(hx * kx * 0.7 + age * 0.8) * sway * 0.5;
      } else size = room[i] * 1.14 * Math.sqrt(open);

      push(hx, hy);
      vx[i] = (vx[i] + (pushX - px[i]) * pull) * drag;
      vy[i] = (vy[i] + (pushY - py[i]) * pull) * drag;
      px[i] += vx[i] * dt;
      py[i] += vy[i] * dt;
      size *= squeeze;
      if (scrolled > 0) {
        // Dots shrink on their way out at the top of the screen.
        const edge = smooth(66, 215, hy - scroll);
        size *= 1 - (1 - edge) * scrolled;
      }
      if (size > 0.24) put(hx + px[i], hy + py[i], size, 1);
    }
  };

  /** A faint field behind everything that lights up around the pointer. */
  const FIELD = 23;
  const moveField = () => {
    if (relaxed) return;
    aimHole(58);
    r2 = 0;
    const halo = hole.open * (1 - overName) * (pointer.mouse ? 1 : 0.6);
    const firstRow = Math.floor((scroll - 40) / FIELD);
    const lastRow = Math.ceil((scroll + height + 40) / FIELD);
    const columns = Math.ceil(width / FIELD);
    const inset = (width - (columns - 1) * FIELD) / 2;
    for (let row = firstRow; row <= lastRow; row++)
      for (let column = 0; column < columns; column++) {
        const x = inset + column * FIELD;
        const y = row * FIELD;
        const a = Math.sin(x * 0.0062 + age * 0.23 + Math.sin(y * 0.0043) * 1.7);
        const b = Math.sin(y * 0.0071 - age * 0.19 + Math.sin(x * 0.0037 + 2) * 1.9);
        const wave = Math.max(0, a * b - 0.12) * 1.1;
        let glow = 0;
        if (halo > 0.02) {
          const q = (x - hole.x) ** 2 + (y - hole.y) ** 2;
          if (q < 90000) glow = Math.exp(-q / 21000) * halo;
        }
        const alpha = wave * 0.15 + glow * 0.42;
        if (alpha < 0.012) continue;
        push(x, y);
        put(x + pushX, y + pushY, (1.7 + wave * 1.3 + glow * 1.6) * squeeze, alpha);
      }
  };

  let overName = 0;
  const readMood = (dt: number) => {
    const active = screens.find((s) => s.kind !== "word" && s.awake && s.on) ?? null;
    const cat = screens.find((s) => s.kind === "cat" && s.awake) ?? null;
    const ease = 1 - Math.exp(-6 * dt);
    const follow = (screen: Screen | null) => {
      if (!screen || !pointer.on || !pointer.mouse)
        return [Math.sin(age * 0.52) * 0.6, Math.sin(age * 0.37) * 0.3];
      return [
        clamp((pointer.x - screen.left - screen.width / 2) / (width * 0.36), -1, 1),
        clamp((pointer.y + scroll - screen.top - screen.height * 0.35) / (height * 0.42), -1, 1),
      ];
    };
    const [x, y] = follow(active);
    look.x += (x - look.x) * ease;
    look.y += (y - look.y) * ease;
    const [cx, cy] = follow(cat);
    mood.lookX += (cx - mood.lookX) * ease;
    mood.lookY += (cy - mood.lookY) * ease;
    mood.breath = Math.sin(age * 1.7);
    if (age > blinkAt) {
      const time = age - blinkAt;
      mood.blink = time < 0.09 ? time / 0.09 : time < 0.17 ? 1 : Math.max(0, 1 - (time - 0.17) / 0.14);
      if (time > 0.32) blinkAt = age + (Math.random() < 0.2 ? 0.12 : 1.8 + Math.random() * 3.6);
    }
    if (age > earAt) {
      const time = age - earAt;
      const flick = Math.sin(time * 46) * Math.exp(-time * 7) * 0.42;
      mood.leftEar = earLeft ? flick : 0;
      mood.rightEar = earLeft ? 0 : flick;
      if (time > 0.8) {
        mood.leftEar = mood.rightEar = 0;
        earLeft = Math.random() < 0.5;
        earAt = age + 3 + Math.random() * 6;
      }
    }
  };

  const overStage = (x: number, y: number) => {
    for (const element of [stage, ending]) {
      const box = element?.getBoundingClientRect();
      if (box && x > box.left && x < box.right && y > box.top && y < box.bottom) return true;
    }
    return false;
  };

  let request = 0;
  let last = 0;
  const tick = (now: number) => {
    request = requestAnimationFrame(tick);
    const passed = now - last;
    const dt = clamp(passed / 1000, 0.001, 0.034);
    last = now;
    age += dt;
    turnOf++;
    scroll = window.scrollY;
    if (age > 2 && !relaxed) {
      slow = clamp(slow + (passed > 25 ? 1 : -0.6), 0, 50);
      if (slow >= 50) relaxed = true;
    }

    if (resized) {
      resized = false;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round((height + SPARE * 2) * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height + SPARE * 2}px`;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uSize, width, height + SPARE * 2);
      gl.uniform1f(uDpr, dpr);
    }

    const toX = pointer.x;
    const toY = pointer.y + scroll;
    if (pointer.on) {
      if (hole.open < 0.03) {
        hole.x = toX;
        hole.y = toY;
      }
      const ease = 1 - Math.exp(-17 * dt);
      hole.x += (toX - hole.x) * ease;
      hole.y += (toY - hole.y) * ease;
    }
    hole.open += ((pointer.on ? 1 : 0) - hole.open) * (1 - Math.exp(-7 * dt));
    const over = pointer.on && overStage(pointer.x, pointer.y);
    calm += ((over ? 0 : 1) - calm) * (1 - Math.exp(-(over ? 7 : 1.6) * dt));
    overName += ((over ? 1 : 0) - overName) * (1 - Math.exp(-6 * dt));
    while (ripples.length && age - ripples[0].at > 1.8) ripples.shift();

    readMood(dt);
    drawn = 0;
    moveField();
    for (const screen of screens) moveScreen(screen, dt);

    // The canvas sits in the page and scrolls with it, so the dots never lag.
    canvas.style.transform = `translate3d(0, ${scroll - SPARE}px, 0)`;
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (drawn) {
      gl.bufferData(gl.ARRAY_BUFFER, points.subarray(0, drawn * 4), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, drawn);
    }
  };

  const play = () => {
    cancelAnimationFrame(request);
    if (document.hidden) return;
    last = performance.now();
    request = requestAnimationFrame(tick);
  };

  // ---- what happens on the page

  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.on = true;
    pointer.mouse = e.pointerType === "mouse";
  };
  const onDown = (e: PointerEvent) => {
    onMove(e);
    const target = e.target as Element | null;
    if (target?.closest("a, button, input")) return;
    ripple(e.clientX, e.clientY + scroll, 1);
    if (overStage(e.clientX, e.clientY)) events.pressed(e.clientX, e.clientY);
    // Poke the cat and it blinks.
    for (const { kind, left, top, width: w, height: h } of screens)
      if (
        kind === "cat" &&
        e.clientX > left &&
        e.clientX < left + w &&
        e.clientY + scroll > top &&
        e.clientY + scroll < top + h
      ) {
        blinkAt = age;
        earAt = Math.min(earAt, age + 0.1);
      }
  };
  const onLeave = () => {
    pointer.on = false;
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") onLeave();
  };

  let settle = 0;
  const onResize = () => {
    // A phone's address bar sliding away only changes the height.
    measure();
    if (window.innerWidth === layoutWidth) return;
    clearTimeout(settle);
    settle = window.setTimeout(build, 140);
  };
  // Pictures and fonts that arrive late can move sections; follow them.
  const follow = () => {
    if (window.innerWidth !== layoutWidth) return build();
    for (const screen of screens) {
      const box = screen.element.getBoundingClientRect();
      const byX = box.left + window.scrollX - screen.left;
      const byY = box.top + window.scrollY - screen.top;
      if (Math.abs(byX) < 0.5 && Math.abs(byY) < 0.5) continue;
      screen.left += byX;
      screen.top += byY;
      for (let i = 0; i < screen.count; i++) {
        screen.x[i] += byX;
        screen.y[i] += byY;
      }
    }
  };
  const watch = new ResizeObserver(follow);

  const theme = new MutationObserver(() => {
    if (root.classList.contains("dark") !== dark) readTheme();
  });
  const onContextLost = () => {
    cancelAnimationFrame(request);
    events.lost();
  };

  let stopped = false;
  const begin = () => {
    if (stopped) return;
    readTheme();
    build();
    events.ready();
    play();
    theme.observe(root, { attributes: true, attributeFilter: ["class"] });
    watch.observe(document.body);
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onLeave, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", play);
    canvas.addEventListener("webglcontextlost", onContextLost);
    if (perches.length) {
      const image = new Image();
      image.onload = () => {
        if (stopped) return;
        catPicture = image;
        build();
      };
      image.src = "/dots/cat.png";
    }
  };
  document.fonts.ready.then(begin);

  return {
    show(next) {
      if (next === picture) return;
      picture = next;
      if (next !== "word") shape = next;
      const box = stage?.getBoundingClientRect();
      if (box && window.scrollY < box.height)
        ripple(box.left + box.width / 2, box.top + box.height / 2 + window.scrollY, 1);
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(request);
      clearTimeout(settle);
      theme.disconnect();
      watch.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onLeave);
      root.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", play);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
