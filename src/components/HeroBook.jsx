"use client";

import { useRef, useEffect, useMemo, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, ContactShadows, useGLTF, useAnimations } from "@react-three/drei";
import * as THREE from "three";
import { useIsTouchDevice, usePrefersReducedMotion } from "@/lib/animation";

const TRACKED_BONE_NAMES = new Set([
  "back_00",
  "spine_01",
  "front_02",
  "front_end_03",
]);

function LoadedBook({ progressRef, reducedMotion, isTouch }) {
  const group = useRef();
  const smoothedProgress = useRef(0);
  const activeActionRef = useRef(null);
  const bonesRef = useRef([]);
  const tempVec = useMemo(() => new THREE.Vector3(), []);
  const { size, viewport } = useThree();
  const { scene, animations } = useGLTF("/assets/book.glb");
  const { actions, names } = useAnimations(animations, group);

  // Balanced book size so open covers stay comfortably inside viewport bounds
  const bookScale =
    size.width < 640
      ? Math.min(0.78, Math.max(0.54, viewport.width / 5.8))
      : size.width < 1024
        ? 1.56
        : 1.88;

  useEffect(() => {
    const found = [];
    scene.traverse((obj) => {
      if (TRACKED_BONE_NAMES.has(obj.name)) {
        found.push(obj);
      }
    });
    bonesRef.current = found;
  }, [scene]);

  useEffect(() => {
    if (names.length === 0) {
      activeActionRef.current = null;
      return;
    }
    const action = actions[names[0]];
    if (!action) return;
    action.play().paused = true;
    activeActionRef.current = action;

    return () => {
      action.stop();
      activeActionRef.current = null;
    };
  }, [actions, names]);

  useFrame((_, delta) => {
    if (!group.current) return;

    const rawProgress = progressRef?.current ?? 0;
    const clampedProgress = Math.min(Math.max(rawProgress, 0), 1);

    if (reducedMotion) {
      group.current.rotation.x = 0;
      group.current.rotation.y = 0;
      group.current.rotation.z = 0;
      group.current.position.y = 0;
      group.current.position.z = 0;
      if (activeActionRef.current) {
        activeActionRef.current.time = 0;
      }
    } else {
      // Frame-rate independent damping for smooth forward & reverse scrubbing
      smoothedProgress.current = THREE.MathUtils.damp(
        smoothedProgress.current,
        clampedProgress,
        8,
        delta
      );
      const p = smoothedProgress.current;

      // Scroll-driven physical choreography only (no mouse parallax)
      const scrollTiltX = THREE.MathUtils.lerp(-0.06, 0.1, p);
      const scrollDepthZ = Math.sin(p * Math.PI) * (isTouch ? 0.3 : 0.6);
      const scrollLiftY = Math.sin(p * Math.PI) * 0.12;

      group.current.rotation.x = THREE.MathUtils.damp(
        group.current.rotation.x,
        scrollTiltX,
        6,
        delta
      );
      group.current.position.z = THREE.MathUtils.damp(
        group.current.position.z,
        scrollDepthZ,
        6,
        delta
      );
      group.current.position.y = THREE.MathUtils.damp(
        group.current.position.y,
        scrollLiftY,
        6,
        delta
      );

      const action = activeActionRef.current;
      if (action) {
        const clipDuration = action.getClip().duration;
        action.time = THREE.MathUtils.damp(action.time, p * clipDuration, 10, delta);
        const subtleTurn = p * 0.35;
        group.current.rotation.y = THREE.MathUtils.damp(
          group.current.rotation.y,
          subtleTurn,
          6,
          delta
        );
      } else {
        // Turn the book gracefully without over-rotating so cover & pages stay legible
        const scrollTurnY = p * Math.PI * 0.85;
        group.current.rotation.y = THREE.MathUtils.damp(
          group.current.rotation.y,
          scrollTurnY,
          6,
          delta
        );
      }
    }

    // Center the SkinnedMesh book dynamically using its live skeleton bone bounds
    const bones = bonesRef.current;
    if (bones.length > 0) {
      scene.updateMatrixWorld(true);
      let minX = Infinity;
      let maxX = -Infinity;
      for (let i = 0; i < bones.length; i++) {
        bones[i].getWorldPosition(tempVec);
        if (tempVec.x < minX) minX = tempVec.x;
        if (tempVec.x > maxX) maxX = tempVec.x;
      }
      if (Number.isFinite(minX) && Number.isFinite(maxX)) {
        const worldCenterX = (minX + maxX) * 0.5;
        group.current.position.x -= worldCenterX;
      }
    }
  });

  return (
    <group ref={group}>
      <Float
        speed={reducedMotion ? 0 : isTouch ? 1.4 : 2}
        rotationIntensity={reducedMotion ? 0 : isTouch ? 0.12 : 0.22}
        floatIntensity={reducedMotion ? 0 : isTouch ? 0.28 : 0.45}
        floatingRange={[-0.08, 0.08]}
      >
        <primitive object={scene} scale={bookScale} position={[0, 0, 0]} />
      </Float>
    </group>
  );
}

export default function HeroBook({ progressRef }) {
  const reducedMotion = usePrefersReducedMotion();
  const isTouch = useIsTouchDevice();

  return (
    <div className="absolute inset-0 z-0 pointer-events-none">
      <Canvas
        dpr={isTouch ? [1, 1.25] : [1, 2]}
        gl={{
          antialias: !isTouch,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.9,
        }}
        shadows={{ type: THREE.PCFShadowMap }}
        camera={{ position: [0, 0.45, 9.2], fov: 45 }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight
          castShadow
          position={[3, 7, 5]}
          intensity={1.45}
          shadow-mapSize={isTouch ? 512 : 1024}
          shadow-bias={-0.0005}
        />
        <spotLight
          position={[-5, 5, 4]}
          angle={0.22}
          penumbra={0.9}
          intensity={0.85}
          castShadow={!isTouch}
        />

        <Suspense fallback={null}>
          <LoadedBook
            progressRef={progressRef}
            reducedMotion={reducedMotion}
            isTouch={isTouch}
          />
        </Suspense>

        <hemisphereLight intensity={0.3} groundColor="#d8d5ce" />

        <ContactShadows
          position={[0, -3.5, 0]}
          opacity={0.45}
          scale={18}
          blur={2}
          far={4.5}
          resolution={isTouch ? 256 : 512}
          frames={isTouch ? 1 : Infinity}
        />
      </Canvas>
    </div>
  );
}

useGLTF.preload("/assets/book.glb");
