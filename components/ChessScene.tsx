'use client';

import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Float, Text } from '@react-three/drei';
import * as THREE from 'three';
import { PROJECTS, ProjectNode, useBoardStore } from '@/store/useBoardStore';

function ChessPiece({ project }: { project: ProjectNode }) {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const { selectedProject, selectProject } = useBoardStore();
  const isSelected = selectedProject?.id === project.id;

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const targetY = hovered || isSelected ? 0.45 : 0.15;
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, delta * 8);
    if (hovered || isSelected) {
      meshRef.current.rotation.y += delta * 1.2;
    }
  });

  return (
    <group
      ref={meshRef}
      position={[project.position[0], 0.15, project.position[2]]}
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
      <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
        <mesh castShadow receiveShadow position={[0, 0.1, 0]}>
          <cylinderGeometry args={[0.32, 0.38, 0.2, 32]} />
          <meshStandardMaterial color="#111111" metalness={0.9} roughness={0.2} />
        </mesh>

        <mesh castShadow position={[0, 0.55, 0]}>
          {project.pieceType === 'king' && <octahedronGeometry args={[0.32, 0]} />}
          {project.pieceType === 'knight' && <coneGeometry args={[0.28, 0.75, 4]} />}
          {project.pieceType === 'rook' && <boxGeometry args={[0.42, 0.7, 0.42]} />}
          {project.pieceType === 'bishop' && <dodecahedronGeometry args={[0.28, 0]} />}
          <meshPhysicalMaterial
            color={isSelected || hovered ? '#ffffff' : '#888888'}
            emissive={isSelected || hovered ? '#38bdf8' : '#000000'}
            emissiveIntensity={isSelected ? 0.6 : hovered ? 0.3 : 0}
            metalness={0.85}
            roughness={0.15}
            clearcoat={1}
          />
        </mesh>

        <Text
          position={[0, 1.15, 0]}
          fontSize={0.16}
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
            metalness={0.6}
            roughness={isDark ? 0.3 : 0.5}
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
    state.camera.lookAt(cameraTarget[0], 0.4, cameraTarget[2]);
  });

  return null;
}

export default function ChessScene() {
  const { selectProject } = useBoardStore();

  return (
    <div className="h-screen w-full bg-[#050505]">
      <Canvas
        shadows
        camera={{ position: [5, 5.5, 6], fov: 42 }}
        onPointerMissed={() => selectProject(null)}
      >
        <color attach="background" args={['#050505']} />
        <fog attach="fog" args={['#050505', 8, 22]} />

        <ambientLight intensity={0.4} />
        <spotLight position={[6, 10, 6]} angle={0.35} penumbra={1} intensity={2.5} castShadow />
        <pointLight position={[-6, 4, -6]} intensity={1.2} color="#38bdf8" />

        <BoardGrid />
        {PROJECTS.map((proj) => (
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
