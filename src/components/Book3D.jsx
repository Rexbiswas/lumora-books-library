"use client";

import { useRef, useEffect, useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  getClothBumpTexture,
  getFallbackCoverTexture,
  getPaperBlockTexture,
  getSpineTexture,
  loadCachedCoverTexture,
} from "@/lib/BookMaterials";

export default function Book3D({
  book,
  index = 0,
  position,
  rotation,
  dimensions,
  color,
  isHovered,
  isSelected,
  isTouch,
  reducedMotion,
  onHoverStart,
  onHoverEnd,
  onSelect,
}) {
  const groupRef = useRef();
  const pointerDownPos = useRef(null);
  const enterElapsedRef = useRef(0);
  const enterScaleRef = useRef(reducedMotion ? 1 : 0.001);
  const [coverTexture, setCoverTexture] = useState(null);

  const { width: thickness, height, depth } = dimensions;
  const boardThickness = 0.045;
  const overhang = 0.05;
  const pageHeight = height - overhang * 2;
  const pageDepth = depth - overhang;
  const pageThickness = Math.max(0.18, thickness - boardThickness * 2);

  useEffect(() => {
    let cancelled = false;
    loadCachedCoverTexture(book?.coverImage).then((tex) => {
      if (!cancelled) {
        setCoverTexture(tex);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [book?.coverImage]);

  const paperTexture = useMemo(() => getPaperBlockTexture(), []);
  const clothBumpTexture = useMemo(() => getClothBumpTexture(), []);
  const fallbackCoverTexture = useMemo(
    () =>
      getFallbackCoverTexture({
        id: book?.id,
        title: book?.title,
        author: book?.author,
        genre: book?.genre,
        baseColor: color,
      }),
    [book?.id, book?.title, book?.author, book?.genre, color]
  );
  const activeCoverTexture = coverTexture || fallbackCoverTexture;
  const spineTexture = useMemo(
    () =>
      getSpineTexture({
        id: book?.id,
        title: book?.title,
        author: book?.author,
        baseColor: color,
      }),
    [book?.id, book?.title, book?.author, color]
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    const baseX = position[0];
    const baseY = position[1];
    const baseZ = position[2];
    const baseRotY = rotation[1];

    let targetX = baseX;
    let targetY = baseY;
    let targetZ = baseZ;
    let targetRotY = baseRotY;

    if (isSelected) {
      targetZ = baseZ + 3.4;
      targetY = baseY + 0.2;
      targetRotY = -Math.PI / 2 + 0.14;
      // Nudge slightly toward center X when pulled forward for balanced framing
      targetX = THREE.MathUtils.lerp(baseX, 0, 0.35);
    } else if (isHovered && !isTouch) {
      targetZ = baseZ + 2.55;
      targetY = baseY + 0.14;
      targetRotY = baseRotY - 0.85;
    }

    if (reducedMotion) {
      groupRef.current.scale.setScalar(1);
      groupRef.current.position.set(targetX, targetY, targetZ);
      groupRef.current.rotation.set(rotation[0], targetRotY, rotation[2]);
      return;
    }

    enterElapsedRef.current += delta;
    const staggerDelay = Math.min(index * 0.055, 0.45);
    const hasStarted = enterElapsedRef.current >= staggerDelay;
    const targetScale = hasStarted ? 1 : 0.001;
    enterScaleRef.current = THREE.MathUtils.damp(enterScaleRef.current, targetScale, 8, delta);
    groupRef.current.scale.setScalar(enterScaleRef.current);

    const dropOffset = (1 - enterScaleRef.current) * 0.9;
    const depthOffset = (1 - enterScaleRef.current) * -0.5;

    groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, targetX, 7, delta);
    groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY + dropOffset, 7, delta);
    groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, targetZ + depthOffset, 7, delta);
    groupRef.current.rotation.y = THREE.MathUtils.damp(groupRef.current.rotation.y, targetRotY, 7, delta);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!isTouch) onHoverStart?.(book);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        if (!isTouch) onHoverEnd?.();
      }}
      onPointerDown={(e) => {
        pointerDownPos.current = { x: e.clientX, y: e.clientY };
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (pointerDownPos.current) {
          const dist = Math.hypot(
            e.clientX - pointerDownPos.current.x,
            e.clientY - pointerDownPos.current.y
          );
          if (dist > 8) return;
        }
        onSelect?.(book);
      }}
    >
      {/* Recessed Page Block */}
      <mesh position={[0, 0, -overhang * 0.5]} castShadow receiveShadow>
        <boxGeometry args={[pageThickness, pageHeight, pageDepth]} />
        <meshStandardMaterial
          map={paperTexture}
          bumpMap={paperTexture}
          bumpScale={0.014}
          color="#f6f1e7"
          roughness={0.92}
          metalness={0.0}
        />
      </mesh>

      {/* Front Cover Board (+X side, faces camera when swung open) */}
      <mesh
        position={[thickness / 2 - boardThickness / 2, 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[boardThickness, height, depth]} />
        <meshPhysicalMaterial
          attach="material-0"
          map={activeCoverTexture}
          bumpMap={clothBumpTexture}
          bumpScale={0.012}
          color={activeCoverTexture ? "#ffffff" : color}
          roughness={0.38}
          metalness={0.04}
          clearcoat={0.28}
          clearcoatRoughness={0.42}
          emissive="#fff6e5"
          emissiveIntensity={isHovered && !isTouch ? 0.05 : 0}
        />
        <meshStandardMaterial attach="material-1" color={color} roughness={0.62} metalness={0.03} />
        <meshStandardMaterial attach="material-2" color={color} roughness={0.62} metalness={0.03} />
        <meshStandardMaterial attach="material-3" color={color} roughness={0.62} metalness={0.03} />
        <meshStandardMaterial attach="material-4" color={color} roughness={0.62} metalness={0.03} />
        <meshStandardMaterial attach="material-5" color={color} roughness={0.62} metalness={0.03} />
      </mesh>

      {/* Back Cover Board (-X side) */}
      <mesh
        position={[-(thickness / 2 - boardThickness / 2), 0, 0]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[boardThickness, height, depth]} />
        <meshStandardMaterial color={color} roughness={0.62} metalness={0.03} />
      </mesh>

      {/* Rounded Front-Facing Spine (+Z side) */}
      <mesh position={[0, 0, depth / 2]} castShadow receiveShadow>
        <cylinderGeometry
          args={[
            thickness / 2,
            thickness / 2,
            height,
            14,
            1,
            false,
            -Math.PI / 2,
            Math.PI,
          ]}
        />
        <meshPhysicalMaterial
          map={spineTexture}
          bumpMap={clothBumpTexture}
          bumpScale={0.018}
          color={spineTexture ? "#ffffff" : color}
          roughness={0.58}
          metalness={0.04}
          clearcoat={0.14}
          clearcoatRoughness={0.5}
          emissive="#fff6e5"
          emissiveIntensity={isHovered && !isTouch ? 0.06 : 0}
        />
      </mesh>

      {/* Top & Bottom Woven Headband Spine Accents */}
      <mesh position={[0, pageHeight / 2 + 0.012, depth / 2 - 0.04]}>
        <boxGeometry args={[pageThickness * 0.88, 0.025, 0.08]} />
        <meshStandardMaterial color="#d8cbb4" roughness={0.85} />
      </mesh>
      <mesh position={[0, -(pageHeight / 2 + 0.012), depth / 2 - 0.04]}>
        <boxGeometry args={[pageThickness * 0.88, 0.025, 0.08]} />
        <meshStandardMaterial color="#d8cbb4" roughness={0.85} />
      </mesh>

      {/* Raised Spine Bands (Physical Binding Ribs) */}
      {[-height * 0.32, 0, height * 0.32].map((bandY, idx) => (
        <mesh key={idx} position={[0, bandY, depth / 2 + thickness * 0.46]}>
          <boxGeometry args={[thickness * 0.72, 0.032, 0.045]} />
          <meshStandardMaterial color={color} roughness={0.48} metalness={0.08} />
        </mesh>
      ))}

      {/* Subtle Satin Bookmark Ribbon Tail */}
      <mesh position={[0.02, -(pageHeight / 2 + 0.08), -0.15]} rotation={[0.08, 0, 0.04]}>
        <boxGeometry args={[0.035, 0.22, 0.015]} />
        <meshStandardMaterial color="#b59461" roughness={0.45} metalness={0.18} />
      </mesh>
    </group>
  );
}
