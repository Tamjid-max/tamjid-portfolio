"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

// Built once at module load (client only): the scene never changes shape.
const ico = new THREE.IcosahedronGeometry(1.25, 2);
const edges = new THREE.EdgesGeometry(ico, 1);
const nodes = new THREE.BufferGeometry().setAttribute("position", ico.getAttribute("position"));
const halo = new Float32Array(600 * 3);
for (let i = 0; i < 600; i++) {
  const v = new THREE.Vector3().randomDirection().multiplyScalar(1.6 + Math.random() * 0.9);
  halo.set([v.x, v.y, v.z], i * 3);
}
const particles = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(halo, 3));

// Wireframe "network" sphere: nodes on an icosphere, edges between them, a halo of signal particles.
function Network() {
  const group = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Points>(null);
  const css = getComputedStyle(document.documentElement);
  const accent = new THREE.Color(css.getPropertyValue("--accent").trim() || "#2b3d86");
  const peach = new THREE.Color(css.getPropertyValue("--peach").trim() || "#f2a27c");


  useFrame((state, dt) => {
    if (!group.current || !haloRef.current) return;
    group.current.rotation.y += dt * 0.15;
    // Ease toward the pointer for a gentle parallax tilt.
    group.current.rotation.x += (state.pointer.y * 0.35 - group.current.rotation.x) * 0.05;
    group.current.rotation.z += (-state.pointer.x * 0.2 - group.current.rotation.z) * 0.05;
    haloRef.current.rotation.y -= dt * 0.05;
  });

  return (
    <group ref={group}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={accent} transparent opacity={0.8} />
      </lineSegments>
      <points geometry={nodes}>
        <pointsMaterial color={peach} size={0.075} sizeAttenuation />
      </points>
      <points ref={haloRef} geometry={particles}>
        <pointsMaterial color={accent} size={0.018} transparent opacity={0.6} sizeAttenuation />
      </points>
    </group>
  );
}

export default function HeroScene() {
  return (
    <Canvas eventSource={document.body} eventPrefix="client" camera={{ position: [0, 0, 4.2], fov: 45 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }} aria-hidden>
      <Network />
    </Canvas>
  );
}
