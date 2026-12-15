import * as THREE from "three";
import * as THREE_RoundedBoxGeometry from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { lit, type SceneBuilder } from "./stage.ts";

const SIDE = 0.94;
const HEIGHTS = [
  [1, 2, 2, 1],
  [2, 3, 3, 2],
  [1, 2, 2, 1],
];
const DROP = 0.7;
const STAGGER = 0.14;
const HOLD = 5;
const RISE = 0.5;
const LIFT = 1.2;
const FLOOR = -1.6;

const easeBack = (p: number) => 1 + 2.2 * (p - 1) ** 3 + 1.2 * (p - 1) ** 2;
const easeIn = (p: number) => p ** 3;
const clamp = (p: number) => Math.min(1, Math.max(0, p));

export const blocks: SceneBuilder = ({ scene, host, camera, random, moving }) => {
  const pointer = new THREE.Vector2();
  const tilt = { x: 0, y: 0 };
  let inside = false;
  const move = (event: PointerEvent) => {
    const box = host.getBoundingClientRect();
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
    inside = Math.abs(pointer.x) <= 1 && Math.abs(pointer.y) <= 1;
  };
  const away = () => {
    inside = false;
  };
  window.addEventListener("pointermove", move, { passive: true });
  document.addEventListener("pointerleave", away);
  const ray = new THREE.Raycaster();
  const root = new THREE.Group();
  root.rotation.set(0.5, -0.66, 0);
  scene.add(root);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x808080, 1.1), new THREE.AmbientLight(0xffffff, 0.35));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-3, 7, 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 6;
  sun.shadow.bias = -0.0008;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 0.5, far: 20 });
  root.add(sun, sun.target);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.28 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  root.add(floor);

  const box = new THREE_RoundedBoxGeometry.RoundedBoxGeometry(SIDE, SIDE, SIDE, 4, 0.1);
  const stone = lit("ink", 0.14, 0.7);
  const brand = lit("accent", 1, 0.4);

  const rows = HEIGHTS.length;
  const cols = HEIGHTS[0]?.length ?? 0;
  const cells = HEIGHTS.flatMap((row, r) =>
    row.flatMap((h, c) => Array.from({ length: h }, (_, level) => ({ r, c, level }))),
  );
  const top = Math.max(...cells.map((cell) => cell.level));
  const peaks = cells.filter((cell) => cell.level === top);
  const peak = peaks[Math.floor(random() * peaks.length)];
  const order = [...cells].sort((a, b) => a.level - b.level || random() - 0.5);
  if (peak) order.push({ ...peak, level: top + 1 });

  const pieces = order.map((cell, i) => {
    const hero = i === order.length - 1;
    const mesh = new THREE.Mesh(box, hero ? brand : stone);
    if (hero) mesh.onBeforeRender = () => brand.emissive.copy(brand.color).multiplyScalar(0.6);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const rest = { x: cell.c - (cols - 1) / 2, y: FLOOR + SIDE / 2 + cell.level, z: cell.r - (rows - 1) / 2 };
    mesh.position.set(rest.x, rest.y, rest.z);
    root.add(mesh);
    return { mesh, rest, i, column: `${cell.r}:${cell.c}`, lift: 0 };
  });
  const meshes = pieces.map((piece) => piece.mesh);

  const build = pieces.length * STAGGER + DROP;
  const lap = build + HOLD + pieces.length * STAGGER * 0.4 + RISE + 0.4;

  return {
    size: [8, 7.4],
    fov: 30,
    shadows: true,
    dispose() {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", away);
    },
    update(t, dt) {
      const k = dt ? 1 - Math.exp(-dt * 6) : 1;
      tilt.x += ((inside ? pointer.y * -0.14 : 0) - tilt.x) * k;
      tilt.y += ((inside ? pointer.x * 0.4 : 0) - tilt.y) * k;
      root.rotation.set(0.5 + tilt.x, -0.66 + 0.25 * Math.sin(t * 0.1) + tilt.y, 0);
      if (!moving) return;
      root.updateMatrixWorld();
      ray.setFromCamera(pointer, camera);
      const hit = inside
        ? ray.intersectObjects(
            meshes.filter((m) => m.visible),
            false,
          )[0]
        : undefined;
      const hot = pieces.find((piece) => piece.mesh === hit?.object)?.column;
      const at = (t + build) % lap;
      for (const piece of pieces) {
        const { mesh, rest, i } = piece;
        piece.lift += ((piece.column === hot ? 0.5 : 0) - piece.lift) * k;
        const p = clamp((at - i * STAGGER) / DROP);
        const down = p === 0 ? 0 : easeBack(p);
        const leave = build + HOLD + (pieces.length - 1 - i) * STAGGER * 0.4;
        const up = easeIn(clamp((at - leave) / RISE));
        mesh.position.y = rest.y + piece.lift + (1 - Math.min(1, down)) * LIFT + up * LIFT * 0.5;
        mesh.scale.setScalar(Math.max(0.001, Math.min(1, p * 1.6) * (1 - up)));
        mesh.visible = p > 0 && up < 1;
      }
    },
  };
};
