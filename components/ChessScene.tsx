'use client';

import { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Float, Text } from '@react-three/drei';
import * as THREE from 'three';
import { ProjectNode, useBoardStore } from '@/store/useBoardStore';

function getStauntonPoints(type: ProjectNode['pieceType']): THREE.Vector2[] {
  switch (type) {
    case 'king':
      return [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.36, 0),
        new THREE.Vector2(0.34, 0.12),
        new THREE.Vector2(0.22, 0.22),
        new THREE.Vector2(0.14, 0.65),
        new THREE.Vector2(0.24, 0.72),
        new THREE.Vector2(0.15, 0.78),
        new THREE.Vector2(0.22, 0.98),
        new THREE.Vector2(0.08, 1.05),
        new THREE.Vector2(0.08, 1.22),
        new THREE.Vector2(0, 1.22),
      ];
    case 'queen':
      return [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.35, 0),
        new THREE.Vector2(0.33, 0.12),
        new THREE.Vector2(0.21, 0.22),
        new THREE.Vector2(0.14, 0.62),
        new THREE.Vector2(0.23, 0.68),
        new THREE.Vector2(0.14, 0.74),
        new THREE.Vector2(0.24, 0.94),
        new THREE.Vector2(0.06, 1.06),
        new THREE.Vector2(0, 1.12),
      ];
    case 'rook':
      return [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.35, 0),
        new THREE.Vector2(0.33, 0.12),
        new THREE.Vector2(0.22, 0.2),
        new THREE.Vector2(0.16, 0.68),
        new THREE.Vector2(0.25, 0.74),
        new THREE.Vector2(0.25, 0.92),
        new THREE.Vector2(0.16, 0.92),
        new THREE.Vector2(0.16, 0.82),
        new THREE.Vector2(0, 0.82),
      ];
    case 'bishop':
      return [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.34, 0),
        new THREE.Vector2(0.32, 0.12),
        new THREE.Vector2(0.2, 0.2),
        new THREE.Vector2(0.13, 0.62),
        new THREE.Vector2(0.21, 0.68),
        new THREE.Vector2(0.12, 0.74),
        new THREE.Vector2(0.19, 0.9),
        new THREE.Vector2(0.05, 1.08),
        new THREE.Vector2(0.07, 1.14),
        new THREE.Vector2(0, 1.14),
      ];
    case 'knight':
    default:
      return [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.34, 0),
        new THREE.Vector2(0.32, 0.12),
        new THREE.Vector2(0.2, 0.22),
        new THREE.Vector2(0.15, 0.55),
        new THREE.Vector2(0.22, 0.62),
        new THREE.Vector2(0.14, 0.68),
        new THREE.Vector2(0, 0.68),
      ];
  }
}

function ChessPiece({ project }: { project: ProjectNode }) {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const { selectedProject, selectProject } = useBoardStore();
  const isSelected = selectedProject?.id === project.id;

  const lathePoints = useMemo(() => getStauntonPoints(project.pieceType), [project.pieceType]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetY = hovered || isSelected ? 0.35 : 0.08;
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, delta * 8);
    if (hovered || isSelected) {
      meshRef.current.rotation.y += delta * 1.1;
    }
  });

  return (
    <group
      ref={meshRef}
      position={[project.position[0], 0.08, project.position[2]]}
      onClick={(e) => {
        e.stopPropagation();
        selectProject(isSelected ? null : project);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <Float speed={1.8} rotationIntensity={0.08} floatIntensity={0.15}>
        <mesh castShadow receiveShadow>
          <latheGeometry args={[lathePoints, 32]} />
          <meshPhysicalMaterial
            color={isSelected || hovered ? '#f8fafc' : '#71717a'}
            emissive={isSelected || hovered ? '#38bdf8' : '#000000'}
            emissiveIntensity={isSelected ? 0.55 : hovered ? 0.25 : 0}
            metalness={0.88}
            roughness={0.14}
            clearcoat={1}
          />
        </mesh>

        {project.pieceType === 'knight' && (
          <mesh castShadow position={[0, 0.85, 0.03]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.18, 0.36, 0.32]} />
            <meshPhysicalMaterial
              color={isSelected || hovered ? '#f8fafc' : '#71717a'}
              emissive={isSelected || hovered ? '#38bdf8' : '#000000'}
              emissiveIntensity={isSelected ? 0.55 : hovered ? 0.25 : 0}
              metalness={0.88}
              roughness={0.14}
              clearcoat={1}
            />
          </mesh>
        )}

        {project.pieceType === 'king' && (
          <mesh castShadow position={[0, 1.28, 0]}>
            <boxGeometry args={[0.16, 0.05, 0.05]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.8} />
          </mesh>
        )}

        <Text
          position={[0, 1.5, 0]}
          fontSize={0.15}
          color={hovered || isSelected ? '#38bdf8' : '#a1a1aa'}
          anchorX="center"
          anchorY="middle"
        >
          {project.square.toUpperCase()} // {project.pieceType.toUpperCase()}
        </Text>
      </Float>
    </group>
  );
}

function BoardGrid() {
  const squares = [];
  for (let x = 0; x < 8; x++) {
    for (let z = 0; z < 8; z++) {
      const isDark = (x + z) % 2 === 1;
      squares.push(
        <mesh key={`${x}-${z}`} position={[x - 3.5, 0, z - 3.5]} receiveShadow>
          <boxGeometry args={[0.98, 0.12, 0.98]} />
          <meshStandardMaterial
            color={isDark ? '#09090b' : '#18181b'}
            metalness={0.65}
            roughness={isDark ? 0.25 : 0.45}
          />
        </mesh>
      );
    }
  }
  return <group>{squares}</group>;
}

function CameraRig() {
  const { cameraTarget } = useBoardStore();
  const vec = new THREE.Vector3();

  useFrame((state, delta) => {
    vec.set(cameraTarget[0] + 4.5, 5.2, cameraTarget[2] + 5.5);
    state.camera.position.lerp(vec, delta * 3);
    state.camera.lookAt(cameraTarget[0], 0.45, cameraTarget[2]);
  });

  return null;
}

export default function ChessScene() {
  const { projects, selectProject } = useBoardStore();

  return (
    <div className="h-screen w-full bg-[#050505]">
      <Canvas
        shadows
        camera={{ position: [5, 5.5, 6], fov: 42 }}
        onPointerMissed={() => selectProject(null)}
      >
        <color attach="background" args={['#050505']} />
        <fog attach="fog" args={['#050505', 8, 22]} />

        <ambientLight intensity={0.45} />
        <spotLight position={[6, 10, 6]} angle={0.35} penumbra={1} intensity={2.6} castShadow />
        <pointLight position={[-6, 4, -6]} intensity={1.4} color="#38bdf8" />

        <BoardGrid />
        {projects.map((proj) => (
          <ChessPiece key={proj.id} project={proj} />
        ))}

        <ContactShadows position={[0, 0.07, 0]} opacity={0.65} scale={12} blur={2} />
        <Environment preset="city" />
        <CameraRig />
        <OrbitControls enablePan={false} minDistance={4} maxDistance={12} maxPolarAngle={Math.PI / 2.2} />
      </Canvas>
    </div>
  );
}
