import * as THREE from "three";
import * as THREE_Line2 from "three/examples/jsm/lines/Line2.js";
import * as THREE_LineGeometry from "three/examples/jsm/lines/LineGeometry.js";
import * as THREE_LineSegments2 from "three/examples/jsm/lines/LineSegments2.js";
import * as THREE_LineSegmentsGeometry from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { FAINT, line, movePoints, moveSegments, type SceneBuilder } from "./stage.ts";

const POINTS = 420;
const LENGTH = 44;
const RADIUS = 0.95;
const TURNS = 6;
const RUNG_EVERY = 5;

export const helix: SceneBuilder = ({ scene, random }) => {
  const ribbon = new THREE.Group();
  scene.add(ribbon);
  const offset = 1.1 + random() * 0.4;

  const edges = [0, offset].map((shift, i) => {
    const points = new Float32Array(POINTS * 3);
    const geometry = new THREE_LineGeometry.LineGeometry();
    geometry.setPositions(points);
    const edge = new THREE_Line2.Line2(geometry, i === 0 ? line("accent", 2) : line("ink", 1.25, 0.5));
    edge.frustumCulled = false;
    ribbon.add(edge);
    return { shift, points, geometry };
  });

  const rungCount = Math.floor(POINTS / RUNG_EVERY);
  const rungPositions = new Float32Array(rungCount * 6);
  const rungGeometry = new THREE_LineSegmentsGeometry.LineSegmentsGeometry().setPositions(rungPositions);
  const rungs = new THREE_LineSegments2.LineSegments2(rungGeometry, line("ink", 1, FAINT));
  rungs.frustumCulled = false;
  ribbon.add(rungs);

  const start = random() * Math.PI * 2;
  return {
    size: [9, 3.4],
    fov: 14,
    update(t) {
      const phase = start + t * 0.45;
      for (const e of edges) {
        for (let i = 0; i < POINTS; i++) {
          const u = i / (POINTS - 1);
          const a = u * Math.PI * 2 * TURNS + phase + e.shift;
          e.points.set([(u - 0.5) * LENGTH, Math.sin(a) * RADIUS, Math.cos(a) * RADIUS], i * 3);
        }
        movePoints(e.geometry, e.points);
      }
      const [edgeA, edgeB] = edges;
      if (edgeA && edgeB) {
        for (let r = 0; r < rungCount; r++) {
          const i = r * RUNG_EVERY * 3;
          rungPositions.set(edgeA.points.subarray(i, i + 3), r * 6);
          rungPositions.set(edgeB.points.subarray(i, i + 3), r * 6 + 3);
        }
      }
      moveSegments(rungGeometry, rungPositions);
      ribbon.rotation.set(0.1 * Math.sin(t * 0.06), 0.18 * Math.sin(t * 0.05), 0);
    },
  };
};
