"use client";

import { useRef, useEffect, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, ContactShadows, useGLTF, useAnimations } from "@react-three/drei";
import * as THREE from "three";

function LoadedBook() {
  const group = useRef();
  const { scene, animations } = useGLTF('/assets/book.glb');
  const { actions, names } = useAnimations(animations, group);

  // Pre-load the book asset
  useEffect(() => {
    // If there are animations, set them up to be scrubbed
    if (names.length > 0) {
      const action = actions[names[0]];
      action.play().paused = true;
    }
  }, [actions, names]);

  useFrame((state) => {
    // Mouse hover effect (subtle)
    const x = (state.pointer.x * Math.PI) / 15;
    const y = (state.pointer.y * Math.PI) / 15;
    
    // Scroll progress (0 to 1)
    const scrollY = window.scrollY;
    const maxScroll = 3500; // Match this exactly with the GSAP "+=3500" scroll distance in Hero.jsx
    const scrollProgress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

    // Apply rotation based on mouse
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, y, 0.1);

    if (names.length > 0) {
      // If the GLB has an animation (e.g., page turning), scrub it based on scroll!
      const action = actions[names[0]];
      if (action) {
        action.time = THREE.MathUtils.lerp(action.time, scrollProgress * action.getClip().duration, 0.1);
      }
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, x, 0.1);
    } else {
      // If no animation, physically rotate the book to "open" it or show its pages
      group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, x + (scrollProgress * Math.PI), 0.1);
    }
  });

  return (
    <group ref={group}>
      <Float
        speed={2} 
        rotationIntensity={0.2} 
        floatIntensity={0.5} 
        floatingRange={[-0.1, 0.1]}
      >
        <primitive object={scene} scale={1.7} position={[0, 0, 0]} />
      </Float>
    </group>
  );
}

function Rig() {
  const { camera, pointer } = useThree();
  const vec = new THREE.Vector3();

  useFrame(() => {
    camera.position.lerp(vec.set(pointer.x * 2, pointer.y * 2, 8), 0.05);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroBook() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none">
      <Canvas shadows={{ type: THREE.PCFShadowMap }} camera={{ position: [0, 0, 8], fov: 45 }}>
        <ambientLight intensity={0.8} />
        <directionalLight
          castShadow
          position={[2.5, 8, 5]}
          intensity={2}
          shadow-mapSize={1024}
        />
        <spotLight
          position={[-5, 5, 5]}
          angle={0.15}
          penumbra={1}
          intensity={1}
          castShadow
        />
        
        <Suspense fallback={null}>
          <LoadedBook />
        </Suspense>
        
        <hemisphereLight intensity={0.5} groundColor="white" />
        
        <ContactShadows
          position={[0, -3.5, 0]}
          opacity={0.4}
          scale={20}
          blur={2}
          far={4.5}
        />
        
        <Rig />
      </Canvas>
    </div>
  );
}

useGLTF.preload('/assets/book.glb');
