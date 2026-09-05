"use client";

import { useRef, useEffect, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, ContactShadows, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import { fetchBooks } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";

function ShelfBook({ position, rotation, color, scale, onClick, isHovered, coverUrl }) {
  const meshRef = useRef();
  const [texture, setTexture] = useState(null);
  
  useEffect(() => {
    if (!coverUrl) return;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      coverUrl,
      (txt) => {
        txt.colorSpace = THREE.SRGBColorSpace; // Ensure correct colors
        setTexture(txt);
      },
      undefined,
      (err) => console.warn("Could not load texture:", coverUrl, err)
    );
  }, [coverUrl]);
  
  useFrame(() => {
    // Smoothly interpolate position and rotation when hovered
    // Pull the book out dramatically and swing it open to reveal the cover
    const targetZ = isHovered ? position[2] + 2.5 : position[2];
    const targetRotY = isHovered ? rotation[1] - 1.3 : rotation[1];
    
    meshRef.current.position.z = THREE.MathUtils.lerp(meshRef.current.position.z, targetZ, 0.08);
    meshRef.current.rotation.y = THREE.MathUtils.lerp(meshRef.current.rotation.y, targetRotY, 0.08);
  });

  return (
    <mesh 
      ref={meshRef}
      position={position} 
      rotation={rotation} 
      scale={scale}
      castShadow
      receiveShadow
      onClick={onClick}
    >
      <boxGeometry args={[1, 4, 2.5]} />
      <meshStandardMaterial attach="material-0" color={color} roughness={0.6} /> {/* Spine */}
      <meshStandardMaterial attach="material-1" color="#fdfbf7" /> {/* Pages */}
      <meshStandardMaterial attach="material-2" color="#fdfbf7" /> {/* Pages */}
      <meshStandardMaterial attach="material-3" color="#fdfbf7" /> {/* Pages */}
      <meshStandardMaterial attach="material-4" map={texture} color={texture ? "white" : color} roughness={0.3} metalness={0.1} /> {/* Front Cover */}
      <meshStandardMaterial attach="material-5" map={texture} color={texture ? "white" : color} roughness={0.3} metalness={0.1} /> {/* Back Cover */}
    </mesh>
  );
}

const colors = ["#2c3e50", "#8e44ad", "#2980b9", "#c0392b", "#16a085", "#f39c12", "#d35400", "#7f8c8d"];

export default function InteractiveBookshelf() {
  const [books, setBooks] = useState([]);
  const [hoveredBook, setHoveredBook] = useState(null);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const data = await fetchBooks("subject:fantasy", 8);
      setBooks(data);
    }
    load();
  }, []);

  return (
    <section className="relative w-full h-[120vh] bg-[#f2f2ef] overflow-hidden flex flex-col justify-center">
      <div className="absolute top-24 left-1/2 -translate-x-1/2 text-center z-10 w-full px-6">
        <h2 className="font-serif text-5xl md:text-6xl text-near-black mb-4">The Digital Bookshelf</h2>
        <p className="font-sans text-secondary-text">A library that feels alive.</p>
      </div>

      <div className="absolute inset-0 z-0 h-full w-full" data-cursor="EXPLORE">
        <Canvas shadows={{ type: THREE.PCFShadowMap }} camera={{ position: [0, 1, 10], fov: 40 }}>
          <ambientLight intensity={0.6} />
          <directionalLight castShadow position={[5, 10, 5]} intensity={1} shadow-mapSize={2048} />
          
          <Suspense fallback={null}>
            <group position={[0, -1, 0]}>
              {/* Shelf */}
              <mesh position={[0, -2.1, 0]} receiveShadow>
                <boxGeometry args={[15, 0.2, 4]} />
                <meshStandardMaterial color="#8b5a2b" roughness={0.9} />
              </mesh>

              {/* Books */}
              {books.map((book, i) => {
                const xPos = -4.5 + (i * 1.3);
                const isHovered = hoveredBook?.id === book.id;
                // Generate procedural differences based on index
                const scale = [0.8 + (i % 3)*0.1, 0.9 + (i % 2)*0.2, 0.9 + (i % 3)*0.1];
                const rotation = [0, (i % 2 === 0 ? 0.05 : -0.05), (i % 3 === 0 ? 0.02 : -0.02)];
                
                return (
                  <group 
                    key={book.id}
                    onPointerOver={(e) => { e.stopPropagation(); setHoveredBook(book); }}
                    onPointerOut={() => setHoveredBook(null)}
                  >
                    <ShelfBook 
                      position={[xPos, 0, 0]}
                      rotation={rotation}
                      scale={scale}
                      color={colors[i % colors.length]}
                      isHovered={isHovered}
                      coverUrl={book.coverImage}
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/books/${book.id}`);
                      }} 
                    />
                  </group>
                );
              })}
            </group>
          </Suspense>

          <hemisphereLight intensity={0.5} groundColor="white" />
          <ContactShadows position={[0, -3.1, 0]} opacity={0.6} scale={20} blur={2.5} far={4} />
        </Canvas>
      </div>

      {/* Floating Info Card */}
      <AnimatePresence>
        {hoveredBook && (
          <motion.div 
            className="absolute bottom-12 left-1/2 -translate-x-1/2 md:left-24 md:translate-x-0 bg-white/90 backdrop-blur-md p-6 rounded-lg shadow-2xl z-20 w-[300px] border border-near-black/5 pointer-events-none"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="font-serif text-xl mb-1 line-clamp-1 text-near-black">{hoveredBook.title}</h3>
            <p className="font-sans text-xs text-secondary-text uppercase tracking-wide mb-4">{hoveredBook.author}</p>
            <div className="flex justify-between items-center text-xs font-medium text-near-black">
              <span className="px-2 py-1 bg-ivory rounded">{hoveredBook.genre}</span>
              <span>★ {hoveredBook.rating}</span>
            </div>
            <p className="text-xs text-secondary-text mt-4 line-clamp-2 leading-relaxed mb-4">
              {hoveredBook.description}
            </p>
            
            <div className="text-xs font-medium text-near-black uppercase tracking-widest flex items-center gap-2 pt-2 border-t border-near-black/10">
              Click book to explore <span className="text-lg leading-none">→</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
