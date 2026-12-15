import * as THREE from "three";
import * as THREE_LineSegments2 from "three/examples/jsm/lines/LineSegments2.js";
import * as THREE_LineSegmentsGeometry from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import * as THREE_SVGLoader from "three/examples/jsm/loaders/SVGLoader.js";
import type { BufferGeometry, MeshBasicMaterial } from "three";
import { FAINT, flat, line, type Built, type SceneBuilder } from "./stage.ts";

export const coinLayouts = ["orbit", "flip", "stack", "helix", "rain", "wall"] as const;
export type CoinLayout = (typeof coinLayouts)[number];

const SEGMENTS = 72;
const FALLBACK = "M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20zM12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14z";
const loader = new THREE_SVGLoader.SVGLoader();

function logoGeometry(d: string, size: number) {
  const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}"/></svg>`);
  const geometry = new THREE.ShapeGeometry(
    data.paths.flatMap((p) => THREE_SVGLoader.SVGLoader.createShapes(p)),
    6,
  );
  geometry.translate(-12, -12, 0);
  geometry.scale(size / 24, -size / 24, 1);
  return geometry;
}

function logo(d: string, size: number, z: number, back: boolean, material: MeshBasicMaterial) {
  const mesh = new THREE.Mesh(logoGeometry(d, size), material);
  mesh.position.z = z;
  if (back) mesh.rotation.y = Math.PI;
  return mesh;
}

function ring(radius: number, depths: number[], squash = 1) {
  const out: number[] = [];
  for (const z of depths) {
    for (let i = 0; i < SEGMENTS; i++) {
      const a = (i / SEGMENTS) * Math.PI * 2;
      const b = ((i + 1) / SEGMENTS) * Math.PI * 2;
      out.push(
        Math.cos(a) * radius,
        Math.sin(a) * radius * squash,
        z,
        Math.cos(b) * radius,
        Math.sin(b) * radius * squash,
        z,
      );
    }
  }
  return out;
}

function segments(positions: number[], material: ReturnType<typeof line>) {
  const lines = new THREE_LineSegments2.LineSegments2(
    new THREE_LineSegmentsGeometry.LineSegmentsGeometry().setPositions(positions),
    material,
  );
  lines.frustumCulled = false;
  return lines;
}

function coin(icon: string, radius: number, hero: boolean) {
  const group = new THREE.Group();
  const pivot = new THREE.Group();
  group.add(pivot);
  const thick = radius * (hero ? 0.16 : 0.14);
  const half = thick / 2;
  const body: BufferGeometry = new THREE.CylinderGeometry(radius, radius, thick, SEGMENTS, 1).rotateX(Math.PI / 2);
  const face = flat(hero ? "accent" : "paper");
  const side = flat(hero ? "accent" : "paper", hero ? 0.72 : 1);
  pivot.add(new THREE.Mesh(body, [side, face, face]));

  const glyph = flat(hero ? "paper" : "ink", hero ? 1 : 0.8);
  glyph.side = THREE.DoubleSide;
  const size = radius * 1.05;
  const faces = [logo(icon, size, half + 0.002, false, glyph), logo(icon, size, -half - 0.002, true, glyph)];
  pivot.add(...faces);

  const rim = radius * 1.003;
  if (hero) {
    const ridges: number[] = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      ridges.push(Math.cos(a) * rim, Math.sin(a) * rim, -half, Math.cos(a) * rim, Math.sin(a) * rim, half);
    }
    pivot.add(segments(ridges, line("paper", 1)));
    pivot.add(segments(ring(radius * 0.86, [half + 0.003, -half - 0.003]), line("paper", 1)));
  } else {
    pivot.add(segments(ring(rim, [half, -half]), line("ink", 1.25, 0.55)));
    pivot.add(segments(ring(radius * 0.84, [half + 0.003, -half - 0.003]), line("ink", 1, FAINT)));
  }
  const handle = {
    group,
    pivot,
    thick,
    hero,
    icon,
    flip: undefined as { start: number; to: string; swapped: boolean } | undefined,
    setIcon(d: string) {
      handle.icon = d;
      for (const f of faces) {
        f.geometry.dispose();
        f.geometry = logoGeometry(d, size);
      }
    },
  };
  return handle;
}

type CoinHandle = ReturnType<typeof coin>;
type Ctx = { root: THREE.Group; hero: string; others: string[]; random: () => number; make: typeof coin };

const layouts: Record<CoinLayout, (c: Ctx) => Built> = {
  orbit({ make, root, hero, others, random }) {
    const big = make(hero, 1.45, true).group;
    root.add(big);
    const orbit = new THREE.Group();
    orbit.rotation.set(0.38, 0, -0.22);
    root.add(orbit);
    const start = random() * Math.PI * 2;
    const small = others.slice(0, 9).map((icon, i, list) => {
      const c = make(icon, 0.4, false).group;
      orbit.add(c);
      return { c, a: start + (i / Math.max(1, list.length)) * Math.PI * 2, spin: random() * Math.PI };
    });
    return {
      size: [7.6, 5],
      fov: 30,
      update(t) {
        big.rotation.set(0.12 * Math.sin(t * 0.3), -0.5 + t * 0.45, 0.05);
        big.position.y = 0.06 * Math.sin(t * 0.7);
        for (const { c, a, spin } of small) {
          const angle = a + t * 0.12;
          c.position.set(Math.cos(angle) * 2.95, 0, Math.sin(angle) * 2.95);
          c.rotation.set(-0.38, spin + t * 0.5, 0.22);
        }
      },
    };
  },

  flip({ make, root, hero, others }) {
    const big = make(hero, 1.35, true).group;
    root.add(big);
    const shadow = segments(ring(1.2, [0], 0.16), line("ink", 1, FAINT));
    shadow.position.y = -2;
    root.add(shadow);
    const resting = others.slice(0, 2).map((icon, i) => {
      const { group, thick } = make(icon, 0.5, false);
      group.rotation.x = -Math.PI / 2 + 0.06;
      group.position.set(i ? 2.2 : -2.35, -2 + thick / 2, i ? 0.3 : -0.4);
      root.add(group);
      return group;
    });
    root.rotation.x = 0.12;
    return {
      size: [6.2, 5.2],
      fov: 30,
      update(t) {
        const hop = Math.abs(Math.sin(t * 0.7));
        big.position.y = -0.1 + hop * 0.55;
        big.rotation.set(t * 1.4, 0.35 * Math.sin(t * 0.25), 0);
        shadow.scale.setScalar(1.05 - hop * 0.25);
        resting.forEach((r, i) => (r.rotation.z = (i ? -1 : 1) * t * 0.08));
      },
    };
  },

  stack({ make, root, hero, others, random }) {
    const r = 0.72;
    const towers = [-2.3, -0.77, 0.77, 2.3];
    let k = 0;
    let top = 0;
    towers.forEach((x, i) => {
      const count = 3 + Math.floor(random() * 6) + (i === 1 ? 3 : 0);
      for (let n = 0; n < count; n++) {
        const { group, thick } = make(others[k++ % Math.max(1, others.length)] ?? hero, r, false);
        group.rotation.set(-Math.PI / 2, 0, random() * Math.PI);
        group.position.set(
          x + (random() - 0.5) * 0.06,
          -1.6 + n * thick * 1.08 + thick / 2,
          (random() - 0.5) * 0.06 + (i % 2) * 0.5,
        );
        root.add(group);
        if (i === 1) top = Math.max(top, group.position.y + thick / 2);
      }
    });
    const big = make(hero, 1, true).group;
    big.position.set(-0.77, top + 0.95, 0);
    root.add(big);
    root.rotation.x = 0.32;
    return {
      size: [6.8, 5.6],
      fov: 30,
      update(t) {
        root.rotation.y = 0.35 * Math.sin(t * 0.12);
        big.rotation.set(0, -0.4 + t * 0.5, 0);
        big.position.y = top + 0.95 + 0.08 * Math.sin(t * 0.8);
      },
    };
  },

  helix({ make, root, hero, others }) {
    const big = make(hero, 0.95, true).group;
    root.add(big);
    const n = 14;
    const small = Array.from({ length: n }, (_, i) => {
      const c = make(others[i % Math.max(1, others.length)] ?? hero, 0.32, false).group;
      root.add(c);
      return c;
    });
    root.rotation.z = -0.18;
    return {
      size: [6, 6.4],
      fov: 30,
      update(t) {
        big.rotation.set(0, t * 0.6, 0);
        small.forEach((c, i) => {
          const a = i * 0.78 + t * 0.35;
          c.position.set(Math.cos(a) * 1.85, (i - (n - 1) / 2) * 0.28, Math.sin(a) * 1.85);
          c.rotation.set(0, -a + Math.PI / 2, 0);
        });
      },
    };
  },

  rain({ make, root, hero, others, random }) {
    const big = make(hero, 1.25, true).group;
    big.position.z = 0.6;
    root.add(big);
    const drops = Array.from({ length: 22 }, (_, i) => {
      const c = make(others[i % Math.max(1, others.length)] ?? hero, 0.22 + random() * 0.18, false).group;
      root.add(c);
      return {
        c,
        x: (random() - 0.5) * 8,
        z: -0.4 - random() * 2.6,
        y: random() * 7,
        speed: 0.22 + random() * 0.25,
        spin: (random() - 0.5) * 2,
        tilt: random() * Math.PI,
      };
    });
    return {
      size: [7.4, 5],
      fov: 30,
      update(t) {
        big.rotation.set(0.15 * Math.sin(t * 0.4), -0.45 + t * 0.4, 0);
        for (const d of drops) {
          d.c.position.set(d.x, 3.5 - ((d.y + t * d.speed) % 7), d.z);
          d.c.rotation.set(d.tilt + t * d.spin * 0.5, t * d.spin, 0);
        }
      },
    };
  },

  wall({ make, root, hero, others }) {
    const cols = 11;
    const rows = 3;
    const step = 0.92;
    const cells: { c: THREE.Group; col: number; row: number }[] = [];
    let k = 0;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const centre = row === 1 && col === (cols - 1) / 2;
        const c = make(centre ? hero : (others[k++ % Math.max(1, others.length)] ?? hero), 0.38, centre).group;
        c.position.set((col - (cols - 1) / 2) * step, (row - (rows - 1) / 2) * step, 0);
        root.add(c);
        cells.push({ c, col, row });
      }
    }
    return {
      size: [10, 3.2],
      fov: 14,
      update(t) {
        for (const { c, col, row } of cells)
          c.rotation.set(0.15 * Math.sin(t * 0.4 + row), 1.1 * Math.sin(t * 0.55 - col * 0.42 + row * 0.35), 0);
        root.rotation.y = 0.1 * Math.sin(t * 0.05);
      },
    };
  },
};

export const coins: SceneBuilder = ({ scene, random, settings }) => {
  const icons = (settings?.icons as string[] | undefined)?.filter(Boolean) ?? [];
  const list = icons.length ? icons : [FALLBACK];
  const pick = Math.min(Math.max(0, Number(settings?.pick ?? 0)), list.length - 1);
  const layout = coinLayouts.includes(settings?.layout as CoinLayout) ? (settings?.layout as CoinLayout) : "orbit";
  const root = new THREE.Group();
  scene.add(root);
  const made: CoinHandle[] = [];
  const make: typeof coin = (...args) => {
    const handle = coin(...args);
    made.push(handle);
    return handle;
  };
  const hero = list[pick] ?? FALLBACK;
  const built = layouts[layout]({ make, root, hero, others: list.filter((_, i) => i !== pick), random });
  let now = 0;
  let current = hero;

  const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
  return {
    ...built,
    update(t, dt) {
      now = t;
      built.update(t, dt);
      for (const c of made) {
        if (!c.flip) continue;
        const length = c.hero ? 0.9 : 0.7;
        const p = Math.min(1, Math.max(0, (t - c.flip.start) / length));
        if (p >= 0.5 && !c.flip.swapped) {
          c.setIcon(c.flip.to);
          c.flip.swapped = true;
        }
        c.pivot.rotation.y = p >= 1 ? 0 : ease(p) * Math.PI;
        c.pivot.scale.setScalar(c.hero ? 1 + 0.1 * Math.sin(p * Math.PI) : 1);
        if (p >= 1) c.flip = undefined;
      }
    },
    apply(next, animate) {
      const nextIcons = (next.icons as string[] | undefined)?.filter(Boolean) ?? [];
      const nextLayout = coinLayouts.includes(next.layout as CoinLayout) ? next.layout : "orbit";
      if (nextLayout !== layout || nextIcons.join("|") !== icons.join("|")) return false;
      const to = list[Math.min(Math.max(0, Number(next.pick ?? 0)), list.length - 1)] ?? FALLBACK;
      if (to === current) return true;
      const from = current;
      current = to;
      for (const c of made) {
        const target = c.hero ? to : c.icon === to ? from : undefined;
        if (!target) continue;
        if (animate) c.flip = { start: now + (c.hero ? 0 : 0.12), to: target, swapped: false };
        else c.setIcon(target);
      }
      return true;
    },
  };
};
