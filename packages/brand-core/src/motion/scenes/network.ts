import * as THREE from "three";
import * as THREE_LineSegments2 from "three/examples/jsm/lines/LineSegments2.js";
import * as THREE_LineSegmentsGeometry from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { FAINT, flat, line, moveSegments, type SceneBuilder } from "./stage.ts";

const COUNT = 38;
const PULSES = 7;

export const network: SceneBuilder = ({ scene, random }) => {
  scene.fog = new THREE.FogExp2(0, 0.045);
  const ball = new THREE.Group();
  scene.add(ball);

  const nodes = Array.from({ length: COUNT }, (_, i) => {
    const r = 3.5 * (i % 3 === 0 ? 0.25 + random() * 0.5 : 0.85 + random() * 0.25);
    const polar = Math.acos(1 - (2 * (i + 0.5)) / COUNT);
    const turn = Math.PI * (1 + Math.sqrt(5)) * i;
    return new THREE.Vector3(
      r * Math.cos(turn) * Math.sin(polar),
      r * Math.sin(turn) * Math.sin(polar),
      r * Math.cos(polar) * 0.6,
    );
  });

  const links: number[] = [];
  nodes.forEach((a, i) => {
    const nearest = nodes
      .map((b, j) => ({ j, d: a.distanceTo(b) }))
      .filter((n) => n.j !== i)
      .sort((x, y) => x.d - y.d)
      .slice(0, 2 + (i % 2));
    for (const { j } of nearest) {
      const target = nodes[j];
      if (target) links.push(a.x, a.y, a.z, target.x, target.y, target.z);
    }
  });
  ball.add(
    new THREE_LineSegments2.LineSegments2(
      new THREE_LineSegmentsGeometry.LineSegmentsGeometry().setPositions(links),
      line("ink", 1, FAINT),
    ),
  );

  const orange = nodes.filter((_, i) => i % 9 === 0);
  const grey = nodes.filter((_, i) => i % 9 !== 0);
  const place = new THREE.Object3D();
  for (const [list, radius, material] of [
    [grey, 0.06, flat("muted")],
    [orange, 0.09, flat("accent")],
  ] as const) {
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(radius, 16, 10), material, list.length);
    list.forEach((p, i) => {
      place.position.copy(p);
      place.updateMatrix();
      dots.setMatrixAt(i, place.matrix);
    });
    ball.add(dots);
  }

  const count = links.length / 6;
  const pulses = Array.from({ length: PULSES }, () => ({
    link: Math.floor(random() * count),
    at: random(),
    speed: 0.18 + random() * 0.22,
  }));
  const pulsePositions = new Float32Array(PULSES * 6);
  const pulseGeometry = new THREE_LineSegmentsGeometry.LineSegmentsGeometry().setPositions(pulsePositions);
  const pulseLines = new THREE_LineSegments2.LineSegments2(pulseGeometry, line("accent", 2));
  pulseLines.frustumCulled = false;
  ball.add(pulseLines);

  return {
    size: [7.8, 7.4],
    update(t, dt) {
      ball.rotation.set(0.12 * Math.cos(t * 0.05), 0.35 * Math.sin(t * 0.07), 0);
      ball.scale.setScalar(1 + 0.03 * Math.sin(t * 0.5));
      pulses.forEach((p, i) => {
        p.at += dt * p.speed;
        if (p.at > 1) Object.assign(p, { at: 0, link: Math.floor(random() * count), speed: 0.18 + random() * 0.22 });
        const from = Math.max(0, p.at - 0.14);
        for (let k = 0; k < 3; k++) {
          const a = links[p.link * 6 + k] ?? 0;
          const b = links[p.link * 6 + 3 + k] ?? 0;
          pulsePositions[i * 6 + k] = a + (b - a) * from;
          pulsePositions[i * 6 + 3 + k] = a + (b - a) * p.at;
        }
      });
      moveSegments(pulseGeometry, pulsePositions);
    },
  };
};
