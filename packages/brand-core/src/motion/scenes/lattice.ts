import * as THREE from "three";
import * as THREE_LineSegments2 from "three/examples/jsm/lines/LineSegments2.js";
import * as THREE_LineSegmentsGeometry from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { flat, line, moveSegments, type SceneBuilder } from "./stage.ts";

export type LatticeSettings = {
  atoms: number;
  spacing: number;
  iron: number;
  oxygen: number;
  oxygenTone: number;
  bonds: number;
  bondTone: number;
  cell: number;
  cellTone: number;
  cellBack: number;
  fade: number;
  turn: number;
  tilt: number;
};

export const latticeDefaults: LatticeSettings = {
  atoms: 2.7,
  spacing: 1,
  iron: 0.095,
  oxygen: 0.05,
  oxygenTone: 0.7,
  bonds: 1,
  bondTone: 0.22,
  cell: 1.25,
  cellTone: 0.6,
  cellBack: 0.12,
  fade: 0.5,
  turn: 90,
  tilt: 19.5,
};

const A1 = new THREE.Vector3(1, 0, 0);
const A2 = new THREE.Vector3(0.5, Math.sqrt(3) / 2, 0);
const A3 = new THREE.Vector3(0, 0, 1.05);
const BOND = 0.86;
const GAP = 0.15;
const FOV = 35;

function football() {
  const g = (1 + Math.sqrt(5)) / 2;
  const ico = [
    [-1, g, 0],
    [1, g, 0],
    [-1, -g, 0],
    [1, -g, 0],
    [0, -1, g],
    [0, 1, g],
    [0, -1, -g],
    [0, 1, -g],
    [g, 0, -1],
    [g, 0, 1],
    [-g, 0, -1],
    [-g, 0, 1],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const near = ico.map((a, i) => ico.flatMap((b, j) => (j !== i && a.distanceTo(b) < 2.01 ? [j] : [])));
  const corners: THREE.Vector3[] = [];
  const found = new Map<string, number>();
  near.forEach((js, i) => {
    const vi = ico[i];
    if (!vi) return;
    js.forEach((j) => {
      const vj = ico[j];
      if (vj) found.set(`${i},${j}`, corners.push(vi.clone().multiplyScalar(2).add(vj).normalize()) - 1);
    });
  });
  const at = (i: number, j: number) => {
    const id = found.get(`${i},${j}`);
    if (id === undefined) throw new Error("Lattice corner is missing.");
    return id;
  };
  const faces: number[][] = [];
  const addHexFaces = (a: number, b: number) => {
    const nearA = near[a] ?? [];
    for (const c of near[b] ?? [])
      if (b < c && nearA.includes(c)) faces.push([at(a, b), at(b, a), at(b, c), at(c, b), at(c, a), at(a, c)]);
  };
  for (let a = 0; a < 12; a++) for (const b of near[a] ?? []) if (a < b) addHexFaces(a, b);
  for (let a = 0; a < 12; a++) {
    const nearA = near[a] ?? [];
    const first = nearA[0];
    if (first === undefined) throw new Error("Lattice face is empty.");
    const ring = [first];
    while (ring.length < 5) {
      const last = ring[ring.length - 1];
      const next = nearA.find((b) => !ring.includes(b) && last !== undefined && (near[b]?.includes(last) ?? false));
      if (next === undefined) throw new Error("Lattice face is open.");
      ring.push(next);
    }
    faces.push(ring.map((b) => at(a, b)));
  }
  const planes = faces.map((ids) => {
    const middle = ids
      .reduce((sum, id) => {
        const corner = corners[id];
        return corner ? sum.add(corner) : sum;
      }, new THREE.Vector3())
      .divideScalar(ids.length);
    return { normal: middle.clone().normalize(), distance: middle.length() };
  });
  const sides = new Map<string, { a: number; b: number; faces: number[] }>();
  faces.forEach((ids, f) =>
    ids.forEach((a, k) => {
      const b = ids[(k + 1) % ids.length];
      if (b === undefined) return;
      const key = a < b ? `${a},${b}` : `${b},${a}`;
      if (!sides.has(key)) sides.set(key, { a, b, faces: [] });
      sides.get(key)?.faces.push(f);
    }),
  );
  return { corners, planes, edges: [...sides.values()] };
}

const cell = football();

function addSite(p: THREE.Vector3, radius: number, seen: Set<string>, found: THREE.Vector3[]) {
  const key = `${Math.round(p.x * 100)},${Math.round(p.y * 100)},${Math.round(p.z * 100)}`;
  if (p.length() > radius || seen.has(key)) return;
  seen.add(key);
  found.push(p);
}

function sites(radius: number, offsets: THREE.Vector3[]) {
  const seen = new Set<string>();
  const found: THREE.Vector3[] = [];
  const n = Math.ceil(radius) + 1;
  const addCell = (i: number, j: number, k: number) => {
    for (const offset of offsets)
      addSite(
        new THREE.Vector3().addScaledVector(A1, i).addScaledVector(A2, j).addScaledVector(A3, k).add(offset),
        radius,
        seen,
        found,
      );
  };
  for (let i = -n - 2; i <= n + 2; i++)
    for (let j = -n - 2; j <= n + 2; j++) for (let k = -n; k <= n; k++) addCell(i, j, k);
  return found;
}

export function latticeModel(settings: Partial<LatticeSettings> = {}) {
  const s = { ...latticeDefaults, ...settings };
  const room = (size: number) => GAP + size / s.spacing;
  const scale = (s.atoms + room(Math.max(s.iron, s.oxygen))) / Math.min(...cell.planes.map((p) => p.distance));
  const fits = (size: number) => (p: THREE.Vector3) =>
    cell.planes.every((f) => p.dot(f.normal) <= f.distance * scale - room(size));
  const across = new THREE.Vector3()
    .addScaledVector(A1, 1 / 3)
    .addScaledVector(A2, 1 / 3)
    .addScaledVector(A3, 0.5);
  const iron = sites(scale, [new THREE.Vector3()]).filter(fits(s.iron));
  const oxygen = sites(scale, [across, across.clone().negate()]).filter(fits(s.oxygen));
  const bonds: number[] = [];
  for (const o of oxygen)
    for (const fe of iron) if (o.distanceTo(fe) < BOND) bonds.push(fe.x, fe.y, fe.z, o.x, o.y, o.z);
  return { iron, oxygen, bonds, scale };
}

function atoms(list: THREE.Vector3[], scale: number, radius: number, material: ReturnType<typeof flat>) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(radius, 16, 10), material, list.length);
  const place = new THREE.Object3D();
  list.forEach((p, i) => {
    place.position.copy(p).multiplyScalar(scale);
    place.updateMatrix();
    mesh.setMatrixAt(i, place.matrix);
  });
  return mesh;
}

export const lattice: SceneBuilder = ({ scene, random, settings }) => {
  const s: LatticeSettings = { ...latticeDefaults, ...(settings as Partial<LatticeSettings>) };
  const { iron, oxygen, bonds, scale } = latticeModel(s);
  const reach = s.atoms * s.spacing;
  const outer = scale * s.spacing;
  if (s.fade > 0) scene.fog = new THREE.FogExp2(0, (s.fade * 0.5) / reach);

  const ball = new THREE.Group();
  scene.add(ball);
  if (s.bonds > 0)
    ball.add(
      new THREE_LineSegments2.LineSegments2(
        new THREE_LineSegmentsGeometry.LineSegmentsGeometry().setPositions(bonds.map((v) => v * s.spacing)),
        line("ink", s.bonds, s.bondTone),
      ),
    );
  if (s.cell > 0) {
    const all = new Float32Array(
      cell.edges.flatMap(({ a, b }) =>
        [...(cell.corners[a]?.toArray() ?? [0, 0, 0]), ...(cell.corners[b]?.toArray() ?? [0, 0, 0])].map(
          (v) => v * outer,
        ),
      ),
    );
    const edge = (n: number) => all.subarray(n * 6, n * 6 + 6);
    const nearLines = new THREE_LineSegments2.LineSegments2(
      new THREE_LineSegmentsGeometry.LineSegmentsGeometry().setPositions(all.slice()),
      line("ink", s.cell, s.cellTone),
    );
    const farLines = new THREE_LineSegments2.LineSegments2(
      new THREE_LineSegmentsGeometry.LineSegmentsGeometry().setPositions(all.slice()),
      line("ink", s.cell * 0.7, s.cellBack),
    );
    ball.add(nearLines);
    if (s.cellBack > 0) ball.add(farLines);
    const nearOut = new Float32Array(all.length);
    const farOut = new Float32Array(all.length);
    const eye = new THREE.Vector3();
    scene.onBeforeRender = (_renderer, _scene, camera) => {
      ball.worldToLocal(eye.copy(camera.position));
      const facing = cell.planes.map((f) => eye.dot(f.normal) > f.distance * outer);
      let nearCount = 0;
      let farCount = 0;
      cell.edges.forEach(({ faces }, n) => {
        if (faces.some((f) => facing[f])) nearOut.set(edge(n), 6 * nearCount++);
        else farOut.set(edge(n), 6 * farCount++);
      });
      for (let n = nearCount; n < cell.edges.length; n++) nearOut.copyWithin(n * 6, 0, 6);
      for (let n = farCount; n < cell.edges.length; n++) farOut.copyWithin(n * 6, 0, 6);
      moveSegments(nearLines.geometry, nearOut);
      moveSegments(farLines.geometry, farOut);
    };
  }
  if (s.oxygen > 0) ball.add(atoms(oxygen, s.spacing, s.oxygen, flat("muted", s.oxygenTone)));
  if (s.iron > 0) ball.add(atoms(iron, s.spacing, s.iron, flat("accent")));

  const start = random() * Math.PI * 2;
  const lean = (s.tilt * Math.PI) / 180;
  const speed = s.turn > 0 ? (Math.PI * 2) / s.turn : 0;
  const view = (outer / Math.cos((FOV * Math.PI) / 360)) * 2 * 1.04;
  return {
    size: [view, view],
    fov: FOV,
    update(t) {
      ball.rotation.set(lean + (speed ? 0.05 * Math.sin(t * 0.11) : 0), start + t * speed, 0);
    },
  };
};
