import * as THREE from "three";
import * as THREE_Line2 from "three/examples/jsm/lines/Line2.js";
import * as THREE_LineGeometry from "three/examples/jsm/lines/LineGeometry.js";
import { FAINT, flat, line, movePoints, type SceneBuilder } from "./stage.ts";

const LENGTH = 44;
const KNOTS = 19;
const SAMPLES = 400;
const TAIL = 0.05;
const DRIFT = 0.08;
const TAIL_SAMPLES = 28;

export const thread: SceneBuilder = ({ scene, random }) => {
  const group = new THREE.Group();
  scene.add(group);

  const threads = [-0.5, 0, 0.5].map((lift, n) => {
    const knots = Array.from({ length: KNOTS }, (_, i) => ({
      x: (i / (KNOTS - 1) - 0.5) * LENGTH,
      y: lift + Math.sin(i * 1.7 + n) * 0.5,
      z: Math.cos(i * 0.9 + n) * 0.6,
      phase: random() * Math.PI * 2,
      speed: 0.18 + random() * 0.2,
      reach: 0.35 + random() * 0.35,
    }));
    const curve = new THREE.CatmullRomCurve3(
      knots.map((k) => new THREE.Vector3(k.x, k.y, k.z)),
      false,
      "catmullrom",
      0.5,
    );
    const points = new Float32Array(SAMPLES * 3);
    const geometry = new THREE_LineGeometry.LineGeometry();
    geometry.setPositions(points);
    const drawn = new THREE_Line2.Line2(geometry, line("ink", 1.25, n === 1 ? FAINT * 2 : FAINT));
    drawn.frustumCulled = false;
    group.add(drawn);
    return { knots, curve, points, geometry };
  });

  const tail = new Float32Array(TAIL_SAMPLES * 3);
  const tailGeometry = new THREE_LineGeometry.LineGeometry();
  tailGeometry.setPositions(tail);
  const tailLine = new THREE_Line2.Line2(tailGeometry, line("accent", 2.5));
  tailLine.frustumCulled = false;
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 12), flat("accent"));
  group.add(tailLine, dot);

  const p = new THREE.Vector3();
  const start = random() * Math.PI * 2;
  return {
    size: [9, 3.2],
    fov: 14,
    update(t) {
      for (const th of threads) {
        th.knots.forEach((k, i) =>
          th.curve.points[i]?.set(
            k.x,
            k.y + Math.sin(t * k.speed + k.phase) * k.reach,
            k.z + Math.cos(t * k.speed * 0.7 + k.phase) * k.reach,
          ),
        );
        for (let i = 0; i < SAMPLES; i++) th.points.set(th.curve.getPoint(i / (SAMPLES - 1), p).toArray(), i * 3);
        movePoints(th.geometry, th.points);
      }
      const along = 0.5 + TAIL / 2 + DRIFT * Math.sin(start + t * 0.09);
      const middle = threads[1]?.curve;
      if (!middle) return;
      for (let i = 0; i < TAIL_SAMPLES; i++)
        tail.set(middle.getPoint(along - TAIL + (TAIL * i) / (TAIL_SAMPLES - 1), p).toArray(), i * 3);
      movePoints(tailGeometry, tail);
      dot.position.copy(middle.getPoint(along, p));
    },
  };
};
