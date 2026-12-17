"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function OrbitalUniverse({ lowPower }: { lowPower: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const nodeRefs = useRef<Array<THREE.Mesh | null>>([]);

  const nodes = useMemo(
    () => [
      { pos: [2.25, 0.35, 0.4] as [number, number, number], color: "#FFD84D", size: 0.25, phase: 0 },
      { pos: [-2.1, -0.55, 0.8] as [number, number, number], color: "#8B5CF6", size: 0.28, phase: 1.3 },
      { pos: [0.65, 1.85, -0.7] as [number, number, number], color: "#6C3BCE", size: 0.22, phase: 2.6 },
      { pos: [-1.1, 1.5, -1.1] as [number, number, number], color: "#FFF2B8", size: 0.2, phase: 3.9 },
      { pos: [1.45, -1.5, -0.6] as [number, number, number], color: "#FFD84D", size: 0.22, phase: 5.1 },
    ],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const speedFactor = lowPower ? 0.55 : 1;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.16 * speedFactor;
      if (!lowPower) {
        groupRef.current.rotation.x = THREE.MathUtils.lerp(
          groupRef.current.rotation.x,
          state.pointer.y * 0.2,
          0.05
        );
        groupRef.current.rotation.z = THREE.MathUtils.lerp(
          groupRef.current.rotation.z,
          -state.pointer.x * 0.14,
          0.05
        );
      }
    }
    if (coreRef.current) {
      coreRef.current.position.y = Math.sin(t * 1.5) * 0.14;
      coreRef.current.rotation.y = t * 0.32 * speedFactor;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.24 * speedFactor;
    if (ring2Ref.current) ring2Ref.current.rotation.x = t * 0.18 * speedFactor;
    if (ring3Ref.current) ring3Ref.current.rotation.y = -t * 0.2 * speedFactor;

    nodeRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const base = nodes[idx];
      mesh.position.y = base.pos[1] + Math.sin(t * 1.7 + base.phase) * 0.14;
      mesh.rotation.y += delta * 0.6 * speedFactor;
    });
  });

  return (
    <group ref={groupRef}>
      {/* Central Luminous Purple + Gold Core */}
      <group ref={coreRef}>
        <mesh>
          <icosahedronGeometry args={[0.92, 1]} />
          <meshStandardMaterial
            color="#6C3BCE"
            emissive="#32166D"
            emissiveIntensity={0.8}
            metalness={0.6}
            roughness={0.2}
          />
        </mesh>
        <mesh scale={1.18}>
          <icosahedronGeometry args={[0.92, 1]} />
          <meshBasicMaterial color="#FFD84D" wireframe transparent opacity={0.48} />
        </mesh>
      </group>

      {/* Orbital Rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 3, 0.3, 0]}>
        <torusGeometry args={[2.1, 0.026, 16, 100]} />
        <meshBasicMaterial color="#FFD84D" transparent opacity={0.78} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[-Math.PI / 3.2, -0.4, 0.5]}>
        <torusGeometry args={[2.55, 0.022, 16, 100]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.62} />
      </mesh>
      <mesh ref={ring3Ref} rotation={[Math.PI / 2.2, 0.8, -0.3]}>
        <torusGeometry args={[2.95, 0.018, 16, 100]} />
        <meshBasicMaterial color="#6C3BCE" transparent opacity={0.48} />
      </mesh>

      {/* Orbiting Destination Nodes */}
      {nodes.map((node, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            nodeRefs.current[idx] = el;
          }}
          position={node.pos}
        >
          <octahedronGeometry args={[node.size, 0]} />
          <meshStandardMaterial
            color={node.color}
            emissive={node.color}
            emissiveIntensity={0.55}
            metalness={0.45}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function HeroOrbitCanvas({ lowPower = false }: { lowPower?: boolean }) {
  return (
    <Canvas
      dpr={lowPower ? [1, 1.2] : [1, 1.75]}
      camera={{ position: [0, 0, 6.4], fov: 42 }}
      gl={{ antialias: !lowPower, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%", display: "block" }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.85} />
      <pointLight position={[5, 5, 5]} intensity={2.3} color="#FFD84D" />
      <pointLight position={[-5, -4, 4]} intensity={2.0} color="#8B5CF6" />
      <pointLight position={[0, 4, -4]} intensity={1.5} color="#6C3BCE" />
      <OrbitalUniverse lowPower={lowPower} />
    </Canvas>
  );
}
