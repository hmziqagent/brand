import * as THREE from "three";
import * as THREE_RoundedBoxGeometry from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Material } from "three";
import { lit, type SceneBuilder } from "./stage.ts";

export const emblemShapes = ["claude", "globe", "star", "hourglass"] as const;
export type EmblemShape = (typeof emblemShapes)[number];

const FLOOR = -1.25;

const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
const clamp = (p: number) => Math.min(1, Math.max(0, p));

function cream(roughness: number) {
  return new THREE.MeshStandardMaterial({ color: 0xf6efe4, roughness, metalness: 0 });
}

function shadow(mesh: THREE.Mesh) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const RAYS = [1, 0.78, 0.92, 0.7, 0.96, 0.82, 1, 0.74, 0.9, 0.8, 0.95, 0.72];

function ray(length: number) {
  const shape = new THREE.Shape();
  const tip = 0.05;
  shape.moveTo(-0.018, 0);
  shape.lineTo(-tip, length - tip);
  shape.absarc(0, length - tip, tip, Math.PI, 0, true);
  shape.lineTo(0.018, 0);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 12,
  });
}

function claude() {
  const group = new THREE.Group();
  group.add(
    shadow(
      new THREE.Mesh(new THREE_RoundedBoxGeometry.RoundedBoxGeometry(1.9, 1.9, 0.42, 6, 0.36), lit("accent", 1, 0.4)),
    ),
  );
  const glyph = cream(0.45);
  RAYS.forEach((length, i) => {
    const mesh = shadow(new THREE.Mesh(ray(length * 0.74), glyph));
    mesh.rotation.z = (i / RAYS.length) * Math.PI * 2 + (i % 2 ? 0.06 : -0.04);
    mesh.position.z = 0.2;
    group.add(mesh);
  });
  return group;
}

function facetedStar(outer: number, inner: number, depth: number, points = 5) {
  const ring: number[][] = [];
  for (let i = 0; i < points * 2; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / points;
    const r = i % 2 === 0 ? outer : inner;
    ring.push([Math.cos(a) * r, Math.sin(a) * r, 0]);
  }
  const front = [0, 0, depth];
  const back = [0, 0, -depth * 0.6];
  const positions: number[] = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i] ?? [0, 0, 0];
    const b = ring[(i + 1) % ring.length] ?? [0, 0, 0];
    positions.push(...front, ...a, ...b, ...back, ...b, ...a);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function star() {
  const group = new THREE.Group();
  const gem = lit("accent", 1, 0.35);
  gem.flatShading = true;
  group.add(shadow(new THREE.Mesh(facetedStar(1, 0.44, 0.34), gem)));
  group.userData.sparkles = scatter(group, [
    { x: 0.95, y: 0.74, z: 0.2, s: 0.3 },
    { x: -1, y: 0.42, z: -0.1, s: 0.2 },
    { x: 0.8, y: -0.78, z: 0.3, s: 0.17 },
  ]);
  return group;
}

function scatter(group: THREE.Group, spots: { x: number; y: number; z: number; s: number }[]) {
  const glint = cream(0.3);
  glint.flatShading = true;
  return spots.map(({ x, y, z, s }, i) => {
    const mesh = new THREE.Mesh(facetedStar(s, s * 0.28, s * 0.3, 4), glint);
    mesh.position.set(x, y, z);
    mesh.userData.phase = i * 1.3;
    group.add(mesh);
    return mesh;
  });
}

function glowing(material: THREE.MeshStandardMaterial, strength: number) {
  return (mesh: THREE.Mesh) => {
    mesh.onBeforeRender = () => material.emissive.copy(material.color).multiplyScalar(strength);
    return mesh;
  };
}

function browser(card: Material, bar: Material, text: Material) {
  const group = new THREE.Group();
  group.add(shadow(new THREE.Mesh(new THREE_RoundedBoxGeometry.RoundedBoxGeometry(0.66, 0.46, 0.06, 3, 0.05), card)));
  const top = new THREE.Mesh(new THREE_RoundedBoxGeometry.RoundedBoxGeometry(0.58, 0.08, 0.02, 2, 0.01), bar);
  top.position.set(0, 0.15, 0.035);
  group.add(top);
  for (const [width, y] of [
    [0.4, 0.02],
    [0.28, -0.08],
  ] as const) {
    const line = new THREE.Mesh(new THREE_RoundedBoxGeometry.RoundedBoxGeometry(width, 0.035, 0.015, 2, 0.008), text);
    line.position.set(-0.22 + width / 2, y, 0.035);
    group.add(line);
  }
  return group;
}

function globe() {
  const group = new THREE.Group();
  group.add(shadow(new THREE.Mesh(new THREE.SphereGeometry(0.74, 64, 48), lit("ink", 0.12, 0.55))));
  const band = lit("ink", 0.32, 0.5);
  for (const lat of [-0.56, -0.3, 0, 0.3, 0.56]) {
    const r = Math.sqrt(0.74 ** 2 - lat ** 2) + 0.004;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 8, 96), band);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = lat;
    group.add(ring);
  }
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.744, 0.012, 8, 96), band);
    ring.rotation.y = (i / 6) * Math.PI;
    group.add(ring);
  }
  const accent = lit("accent", 1, 0.4);
  const cities = [
    [0.4, 0.5],
    [1.4, -0.2],
    [2.5, 0.25],
    [3.6, -0.45],
    [4.6, 0.1],
    [5.5, 0.55],
  ];
  for (const [lon = 0, lat = 0] of cities) {
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), accent);
    dot.position.set(Math.cos(lat) * Math.cos(lon) * 0.75, Math.sin(lat) * 0.75, Math.cos(lat) * Math.sin(lon) * 0.75);
    group.add(dot);
  }
  const orbit = new THREE.Group();
  orbit.rotation.set(0.32, 0, 0.18);
  const path = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.008, 8, 128), lit("ink", 0.3, 0.6));
  path.rotation.x = Math.PI / 2;
  orbit.add(path);
  const spin = new THREE.Group();
  orbit.add(spin);
  const card = cream(0.5);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const holder = new THREE.Group();
    holder.position.set(Math.cos(a) * 1.12, 0, Math.sin(a) * 1.12);
    const site = browser(card, accent, lit("ink", 0.35, 0.6));
    holder.add(site);
    holder.userData.site = site;
    spin.add(holder);
  }
  group.add(orbit);
  group.userData.spin = spin;
  return group;
}

const BULB = 0.62;
const NECK = 0.06;

function hourglass() {
  const group = new THREE.Group();
  const glass = new THREE.Group();
  group.add(glass);
  const stone = lit("ink", 0.14, 0.7);
  const frame = lit("ink", 0.45, 0.6);
  const profile: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const y = -BULB + (i / 24) * BULB * 2;
    const u = Math.abs(y) / BULB;
    profile.push(new THREE.Vector2(NECK + 0.42 * Math.sin(Math.min(1, u * 1.08) * Math.PI * 0.5) ** 1.4, y));
  }
  stone.transparent = true;
  stone.opacity = 0.55;
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), stone);
  glass.add(body);
  const sandMaterial = lit("accent", 1, 0.45);
  const glow = glowing(sandMaterial, 0.45);
  for (const y of [-1, 1]) {
    const cap = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.14, 48), frame));
    cap.position.y = y * (BULB + 0.07);
    glass.add(cap);
    const trim = glow(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.022, 10, 64), sandMaterial));
    trim.rotation.x = Math.PI / 2;
    trim.position.y = y * (BULB + 0.07);
    glass.add(trim);
  }
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const post = shadow(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, BULB * 2, 12), frame));
    post.position.set(Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5);
    glass.add(post);
  }
  const height = BULB * 0.72;
  const cone = new THREE.ConeGeometry(0.36, height, 40);
  const make = (dir: 1 | -1) => {
    const mesh = glow(new THREE.Mesh(cone, sandMaterial));
    mesh.castShadow = true;
    if (dir === 1) mesh.rotation.z = Math.PI;
    glass.add(mesh);
    return { mesh, dir };
  };
  const piles = [make(-1), make(1)];
  const stream = glow(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, BULB * 1.1, 8), sandMaterial));
  glass.add(stream);
  const grain = new THREE.SphereGeometry(0.026, 10, 8);
  const grains = Array.from({ length: GRAINS }, (_, i) => {
    const mesh = glow(new THREE.Mesh(grain, sandMaterial));
    mesh.userData.drift = ((i * 7) % 5) / 5 - 0.4;
    glass.add(mesh);
    return mesh;
  });
  group.userData.hourglass = { glass, piles, stream, grains, height };
  group.userData.sparkles = scatter(group, [
    { x: 0.78, y: 0.62, z: 0.2, s: 0.24 },
    { x: -0.8, y: 0.12, z: 0.1, s: 0.18 },
    { x: 0.7, y: -0.6, z: 0.3, s: 0.14 },
  ]);
  return group;
}

type Hourglass = {
  glass: THREE.Group;
  piles: { mesh: THREE.Mesh; dir: 1 | -1 }[];
  stream: THREE.Mesh;
  grains: THREE.Mesh[];
  height: number;
};

const GRAINS = 7;

function fall(grains: THREE.Mesh[], time: number, down: number, running: boolean) {
  grains.forEach((mesh, i) => {
    const p = (time * 1.4 + i / grains.length) % 1;
    mesh.visible = running;
    mesh.position.set((mesh.userData.drift as number) * 0.05 * p, down * (0.04 + p * BULB * 0.7), 0);
    mesh.scale.setScalar(1 - p * 0.5);
  });
}

function setPile({ mesh, dir }: { mesh: THREE.Mesh; dir: 1 | -1 }, height: number, fill: number, fromBase: boolean) {
  const s = Math.max(0.001, fill);
  mesh.scale.setScalar(s);
  const base = dir * (BULB - 0.02);
  const apex = dir * (BULB - 0.02 - height);
  const centre = fromBase ? base - (dir * (s * height)) / 2 : apex + (dir * (s * height)) / 2;
  mesh.position.y = centre;
  mesh.visible = fill > 0.02;
}

const FLOW = 3.2;
const TURN = 0.8;

function orbitSites(spin: THREE.Group, object: THREE.Group, time: number) {
  spin.rotation.y = -time * 0.5 - 0.6;
  for (const holder of spin.children) {
    const site = holder.userData.site as THREE.Group | undefined;
    if (site) site.rotation.y = -spin.rotation.y - object.rotation.y;
  }
}

function twinkle(sparkles: THREE.Mesh[], time: number, moving: boolean) {
  for (const sparkle of sparkles) {
    const phase = sparkle.userData.phase as number;
    sparkle.scale.setScalar(moving ? 0.55 + 0.45 * Math.abs(Math.sin(time * 1.6 + phase)) : 1);
    sparkle.rotation.z = moving ? time * 0.8 + phase : 0;
  }
}

function pour(sand: Hourglass, time: number, moving: boolean) {
  const lap = FLOW + TURN;
  const n = Math.floor(time / lap);
  const at = time - n * lap;
  const flow = moving ? clamp(at / FLOW) : 0.4;
  const turn = easeInOut(clamp((at - FLOW) / TURN));
  sand.glass.rotation.z = (n + turn) * Math.PI;
  const down = n % 2 === 0 ? -1 : 1;
  for (const pile of sand.piles) {
    const below = pile.dir === down;
    setPile(pile, sand.height, below ? flow : 1 - flow, below);
  }
  const running = flow > 0 && flow < 0.97 && turn === 0;
  sand.stream.visible = running;
  sand.stream.position.y = down * BULB * 0.45;
  fall(sand.grains, time, down, running && moving);
}

export const emblem: SceneBuilder = ({ scene, host, settings, moving }) => {
  const shape = emblemShapes.includes(settings?.shape as EmblemShape) ? (settings?.shape as EmblemShape) : "star";
  const pointer = new THREE.Vector2();
  const tilt = { x: 0, y: 0 };
  let inside = false;
  const move = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const margin = box.width;
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    inside =
      event.clientX > box.left - margin &&
      event.clientX < box.right + margin &&
      event.clientY > box.top - margin &&
      event.clientY < box.bottom + margin;
  };
  const away = () => {
    inside = false;
  };
  window.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerleave", away);

  const root = new THREE.Group();
  root.rotation.set(0.22, 0, 0);
  scene.add(root);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x808080, 1.1), new THREE.AmbientLight(0xffffff, 0.35));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-1.6, 8, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0008;
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 20 });
  root.add(sun, sun.target);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  root.add(floor);

  const object =
    shape === "claude" ? claude() : shape === "globe" ? globe() : shape === "hourglass" ? hourglass() : star();
  const spin = object.userData.spin as THREE.Group | undefined;
  const sparkles = object.userData.sparkles as THREE.Mesh[] | undefined;
  const sand = object.userData.hourglass as Hourglass | undefined;
  root.add(object);

  return {
    size: [3.3, 3.3],
    fov: 28,
    shadows: true,
    dispose() {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", away);
    },
    update(t, dt) {
      const k = dt ? 1 - Math.exp(-dt * 6) : 1;
      tilt.x += ((inside ? pointer.y * -0.3 : 0) - tilt.x) * k;
      tilt.y += ((inside ? pointer.x * 0.5 : 0) - tilt.y) * k;
      const time = moving ? t : 0;
      object.position.y = 0.08 + 0.06 * Math.sin(time * 1.6);
      root.rotation.x = 0.22 + tilt.x;
      if (shape === "globe") object.rotation.y = -0.3 + 0.25 * Math.sin(time * 0.5) + tilt.y;
      else object.rotation.y = (shape === "hourglass" ? 0.3 : -0.45) + 0.35 * Math.sin(time * 0.9) + tilt.y;
      if (spin) orbitSites(spin, object, time);
      if (sparkles) twinkle(sparkles, time, moving);
      if (sand) pour(sand, time, moving);
    },
  };
};
