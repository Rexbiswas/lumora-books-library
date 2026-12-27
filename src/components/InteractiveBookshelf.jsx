"use client";

import { useRef, useEffect, useMemo, useState, useCallback, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";
import {
  setupSectionHeadingReveal,
  useIsTouchDevice,
  usePrefersReducedMotion,
} from "@/lib/animation";
import { getWoodBumpTexture, getWoodShelfTexture } from "@/lib/BookMaterials";
import { getMoodLabel } from "@/lib/moods";
import Book3D from "./Book3D";
import BookDetailDrawer from "./BookDetailDrawer";
import BookCoverMedia from "./shared/BookCoverMedia";

const SPINE_COLORS = [
  "#243447",
  "#6b3a4c",
  "#2c4c5b",
  "#7c2d2d",
  "#274e47",
  "#8c6239",
  "#3b3a4f",
  "#4f5d55",
];

const SHELF_TOP_Y = -2.0;

function computeShelfLayout(books) {
  const gap = 0.42;
  const specs = books.map((book, i) => {
    const width = 0.5 + ((i * 7) % 3) * 0.08;
    const height = 3.25 + ((i * 5) % 4) * 0.15;
    const depth = 2.15 + (i % 3) * 0.1;
    const rotation = [
      0,
      i % 2 === 0 ? 0.025 : -0.025,
      i % 3 === 0 ? 0.01 : -0.01,
    ];
    return { book, width, height, depth, rotation, color: SPINE_COLORS[i % SPINE_COLORS.length] };
  });

  const totalWidth =
    specs.reduce((sum, s) => sum + s.width, 0) + Math.max(0, specs.length - 1) * gap;

  let cursorX = -totalWidth / 2;
  return specs.map((spec) => {
    const x = cursorX + spec.width / 2;
    cursorX += spec.width + gap;
    const y = SHELF_TOP_Y + spec.height / 2;
    return {
      ...spec,
      position: [x, y, 0],
    };
  });
}

function CameraRig({ selectedItem, isTouch, reducedMotion, shelfScale }) {
  const lookTargetRef = useRef(new THREE.Vector3(0, -1.1, 0));

  useFrame((state, delta) => {
    const cam = state.camera;
    const lookTarget = lookTargetRef.current;
    const baseZ = isTouch ? 12.2 : 11.4;
    const selectedX = selectedItem ? selectedItem.position[0] * shelfScale : 0;

    const targetX = selectedItem ? selectedX * 0.26 : 0;
    const targetY = selectedItem ? 0.55 : 0.35;
    const targetZ = selectedItem ? (isTouch ? 10.6 : 9.4) : baseZ;

    const lookX = selectedItem ? selectedX * 0.2 : 0;
    const lookY = selectedItem ? -0.95 : -1.1;
    const lookZ = selectedItem ? 0.65 : 0;

    if (reducedMotion) {
      cam.position.set(targetX, targetY, targetZ);
      lookTarget.set(lookX, lookY, lookZ);
      cam.lookAt(lookTarget);
      return;
    }

    const nx = THREE.MathUtils.damp(cam.position.x, targetX, 4.5, delta);
    const ny = THREE.MathUtils.damp(cam.position.y, targetY, 4.5, delta);
    const nz = THREE.MathUtils.damp(cam.position.z, targetZ, 4.5, delta);
    cam.position.set(nx, ny, nz);

    const lx = THREE.MathUtils.damp(lookTarget.x, lookX, 5, delta);
    const ly = THREE.MathUtils.damp(lookTarget.y, lookY, 5, delta);
    const lz = THREE.MathUtils.damp(lookTarget.z, lookZ, 5, delta);
    lookTarget.set(lx, ly, lz);
    cam.lookAt(lookTarget);
  });

  return null;
}

function ShelfScene({
  layout,
  selectedMood,
  hoveredBook,
  selectedBook,
  isTouch,
  reducedMotion,
  onHoverStart,
  onHoverEnd,
  onSelect,
}) {
  const { viewport } = useThree();
  const woodTexture = useMemo(() => getWoodShelfTexture(), []);
  const woodBumpTexture = useMemo(() => getWoodBumpTexture(), []);
  const shelfScale = Math.min(1, Math.max(0.42, viewport.width / 9.8));
  const selectedItem = useMemo(
    () => layout.find((item) => item.book.id === selectedBook?.id) || null,
    [layout, selectedBook]
  );

  const halfSpan = useMemo(() => {
    if (layout.length === 0) return 3.2;
    const first = layout[0];
    const last = layout[layout.length - 1];
    return Math.max(2.6, Math.abs(last.position[0] - first.position[0]) / 2 + 0.55);
  }, [layout]);

  return (
    <>
      <CameraRig
        selectedItem={selectedItem}
        isTouch={isTouch}
        reducedMotion={reducedMotion}
        shelfScale={shelfScale}
      />

      <group position={[0, -1.45, 0]} scale={shelfScale}>
        {/* Dark Walnut Shelf Plank */}
        <mesh position={[0, SHELF_TOP_Y - 0.13, 0]} receiveShadow castShadow>
          <boxGeometry args={[12.4, 0.26, 3.6]} />
          <meshStandardMaterial
            map={woodTexture}
            bumpMap={woodBumpTexture}
            bumpScale={0.018}
            color={woodTexture ? "#ffffff" : "#3a2719"}
            roughness={0.68}
            metalness={0.05}
          />
        </mesh>

        {/* Muted Bronze Front Shelf Inlay */}
        <mesh position={[0, SHELF_TOP_Y - 0.04, 1.81]}>
          <boxGeometry args={[12.4, 0.035, 0.03]} />
          <meshStandardMaterial color="#9a7b52" roughness={0.38} metalness={0.55} />
        </mesh>

        {/* Muted Bronze Bookends */}
        {layout.length > 0 && (
          <>
            <mesh position={[-halfSpan, SHELF_TOP_Y + 0.65, 0]} castShadow>
              <boxGeometry args={[0.08, 1.3, 1.4]} />
              <meshStandardMaterial color="#8f724b" roughness={0.42} metalness={0.5} />
            </mesh>
            <mesh position={[halfSpan, SHELF_TOP_Y + 0.65, 0]} castShadow>
              <boxGeometry args={[0.08, 1.3, 1.4]} />
              <meshStandardMaterial color="#8f724b" roughness={0.42} metalness={0.5} />
            </mesh>
          </>
        )}

        {/* Books */}
        {layout.map((item, idx) => (
          <Book3D
            key={`${selectedMood || "all"}-${item.book.id}`}
            index={idx}
            book={item.book}
            position={item.position}
            rotation={item.rotation}
            dimensions={{ width: item.width, height: item.height, depth: item.depth }}
            color={item.color}
            isHovered={hoveredBook?.id === item.book.id}
            isSelected={selectedBook?.id === item.book.id}
            isTouch={isTouch}
            reducedMotion={reducedMotion}
            onHoverStart={onHoverStart}
            onHoverEnd={onHoverEnd}
            onSelect={onSelect}
          />
        ))}
      </group>
    </>
  );
}

export default function InteractiveBookshelf({
  selectedMood = null,
  onSelectMood,
  onResetMood,
}) {
  const sectionRef = useRef(null);
  const requestIdRef = useRef(0);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [hoveredBook, setHoveredBook] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const isTouch = useIsTouchDevice();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    let timer = null;
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
      if (!gl) {
        timer = setTimeout(() => setWebglUnavailable(true), 0);
      }
    } catch {
      timer = setTimeout(() => setWebglUnavailable(true), 0);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    return setupSectionHeadingReveal(sectionRef.current, {
      eyebrowSelector: ".bookshelf-eyebrow",
      headingSelector: ".bookshelf-heading",
      leadSelector: ".bookshelf-lead",
      start: "top 78%",
    });
  }, []);

  const loadBooks = useCallback(async (moodSlug, signal, reqId) => {
    setLoading(true);
    setError(null);
    setHoveredBook(null);

    try {
      const endpoint = moodSlug
        ? `/api/books/mood/${encodeURIComponent(moodSlug)}?limit=8`
        : `/api/books?limit=8`;

      const res = await fetch(endpoint, { signal });
      const payload = await res.json().catch(() => null);

      if (signal.aborted || requestIdRef.current !== reqId) return;

      if (!res.ok || !payload?.success) {
        setError("Unable to load volumes right now. Please try again.");
        setLoading(false);
        return;
      }

      const items = Array.isArray(payload.data?.items) ? payload.data.items : [];
      setBooks(items);
      setSelectedBook((prev) =>
        prev && items.some((b) => b.id === prev.id) ? prev : null
      );
      setLoading(false);
    } catch (err) {
      if (err?.name === "AbortError" || signal.aborted) return;
      if (requestIdRef.current !== reqId) return;
      setError("Unable to load volumes right now. Please try again.");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const reqId = ++requestIdRef.current;
    loadBooks(selectedMood, controller.signal, reqId);
    return () => {
      controller.abort();
    };
  }, [selectedMood, reloadNonce, loadBooks]);

  const activeMoodLabel = selectedMood ? getMoodLabel(selectedMood) : null;
  const layout = useMemo(() => computeShelfLayout(books), [books]);

  return (
    <section
      id="digital-bookshelf"
      ref={sectionRef}
      aria-label="The Digital Bookshelf"
      className="relative w-full min-h-[85svh] md:h-[100svh] bg-[#f2f2ef] overflow-hidden flex flex-col justify-between"
    >
      {/* Header */}
      <div className="relative pt-16 md:pt-20 text-center z-10 w-full px-6 pointer-events-none">
        <span className="bookshelf-eyebrow lumora-eyebrow text-near-black/60 block mb-2">
          {activeMoodLabel ? `Mood · ${activeMoodLabel}` : "Interactive Archive"}
        </span>
        <h2 className="bookshelf-heading lumora-section-title text-near-black mb-2.5">
          The Digital Bookshelf
        </h2>
        <p className="bookshelf-lead lumora-editorial-lead text-secondary-text">
          {isTouch
            ? "Tap a volume to inspect its edition."
            : "A library that feels alive."}
        </p>
      </div>

      {/* 3D Canvas or Graceful Non-WebGL Fallback */}
      {webglUnavailable ? (
        <div className="relative z-10 w-full flex-1 flex items-center justify-center px-6 py-8">
          <div className="lumora-container grid grid-cols-2 sm:grid-cols-4 gap-5 max-w-4xl">
            {books.map((book) => (
              <button
                key={book.id}
                type="button"
                onClick={() => setSelectedBook(book)}
                className="group text-left rounded-lg overflow-hidden bg-white p-2.5 border border-near-black/10 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="aspect-[2/3] rounded overflow-hidden mb-2">
                  <BookCoverMedia
                    src={book.coverImage}
                    title={book.title}
                    author={book.author}
                  />
                </div>
                <p className="font-serif text-sm text-near-black line-clamp-1">
                  {book.title}
                </p>
                <p className="font-sans text-[10px] text-near-black/60 truncate">
                  {book.author}
                </p>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="absolute inset-0 z-0 h-full w-full" data-cursor="VIEW">
          <Canvas
            dpr={isTouch ? [1, 1.5] : [1, 2]}
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 0.94,
            }}
            shadows={{ type: THREE.PCFShadowMap }}
            camera={{ position: [0, 0.35, isTouch ? 12.2 : 11.4], fov: 40 }}
            onCreated={({ gl }) => {
              const canvas = gl.domElement;
              const onLost = (e) => {
                e.preventDefault();
                setWebglUnavailable(true);
              };
              const onRestored = () => setWebglUnavailable(false);
              canvas.addEventListener("webglcontextlost", onLost, false);
              canvas.addEventListener("webglcontextrestored", onRestored, false);
            }}
          >
            <ambientLight intensity={0.42} />
            <directionalLight
              castShadow
              position={[4.5, 9.5, 5.5]}
              intensity={1.35}
              color="#fff8ee"
              shadow-mapSize={isTouch ? 512 : 1024}
              shadow-bias={-0.0005}
            />
            <pointLight
              position={[-6, 3, 5]}
              intensity={0.45}
              color="#f5e6d3"
            />
            <pointLight
              position={[0, 2.2, 2.5]}
              intensity={0.35}
              color="#ffe9c8"
            />

            <Suspense fallback={null}>
              {layout.length > 0 && (
                <ShelfScene
                  layout={layout}
                  selectedMood={selectedMood}
                  hoveredBook={hoveredBook}
                  selectedBook={selectedBook}
                  isTouch={isTouch}
                  reducedMotion={reducedMotion}
                  onHoverStart={(book) => setHoveredBook(book)}
                  onHoverEnd={() => setHoveredBook(null)}
                  onSelect={(book) => {
                    setHoveredBook(null);
                    setSelectedBook(book);
                  }}
                />
              )}
            </Suspense>

            <hemisphereLight intensity={0.4} groundColor="#2c241d" />
            <ContactShadows
              position={[0, -3.55, 0]}
              opacity={0.5}
              scale={18}
              blur={2.4}
              far={4}
            />
          </Canvas>
        </div>
      )}

      {/* Loading / Empty / Error Overlays */}
      <AnimatePresence>
        {loading && (
          <motion.div
            key="bookshelf-loading"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-5 py-2.5 rounded-full bg-[#f9f8f4]/95 border border-near-black/10 shadow-md"
          >
            <span className="font-sans text-[11px] uppercase tracking-[0.18em] text-near-black/75">
              {activeMoodLabel
                ? `Curating ${activeMoodLabel} volumes…`
                : "Curating bookshelf…"}
            </span>
          </motion.div>
        )}

        {!loading && error && (
          <motion.div
            key="bookshelf-error"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 max-w-sm w-[calc(100%-2rem)] bg-[#f9f8f4]/95 backdrop-blur-md border border-near-black/10 rounded-2xl p-6 text-center shadow-[0_20px_50px_rgba(17,17,17,0.1)]"
          >
            <p className="font-serif text-xl text-near-black mb-1.5">
              Shelf Temporarily Unavailable
            </p>
            <p className="font-sans text-xs text-near-black/65 mb-4">
              {error}
            </p>
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="px-4 py-2 rounded-full bg-near-black text-ivory font-sans text-[10px] uppercase tracking-[0.18em] font-medium hover:bg-black transition-colors"
              >
                Retry
              </button>
              {selectedMood && (
                <button
                  type="button"
                  onClick={() => onResetMood?.()}
                  className="px-4 py-2 rounded-full border border-near-black/20 text-near-black font-sans text-[10px] uppercase tracking-[0.18em] font-medium hover:bg-near-black/5 transition-colors"
                >
                  Reset Mood
                </button>
              )}
            </div>
          </motion.div>
        )}

        {!loading && !error && books.length === 0 && (
          <motion.div
            key="bookshelf-empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 max-w-sm w-[calc(100%-2rem)] bg-[#f9f8f4]/95 backdrop-blur-md border border-near-black/10 rounded-2xl p-6 text-center shadow-[0_20px_50px_rgba(17,17,17,0.1)]"
          >
            <p className="font-serif text-xl text-near-black mb-1.5">
              {activeMoodLabel
                ? `No ${activeMoodLabel} volumes yet`
                : "No volumes on shelf"}
            </p>
            <p className="font-sans text-xs text-near-black/65 mb-4">
              {activeMoodLabel
                ? "Try another mood or return to the full curated archive."
                : "Check back soon as new editions are cataloged."}
            </p>
            {selectedMood && (
              <button
                type="button"
                onClick={() => onResetMood?.()}
                className="px-5 py-2 rounded-full bg-near-black text-ivory font-sans text-[10px] uppercase tracking-[0.18em] font-medium hover:bg-black transition-colors"
              >
                Reset Mood
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Hover Preview Card */}
      <AnimatePresence>
        {hoveredBook && !selectedBook && !isTouch && (
          <motion.div
            className="hidden md:block absolute bottom-20 left-16 bg-[#f9f8f4]/95 backdrop-blur-md p-5 rounded-xl shadow-[0_20px_50px_rgba(17,17,17,0.12)] z-20 w-[300px] border border-near-black/10 pointer-events-none"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.25 }}
          >
            <h3 className="font-serif text-xl leading-snug mb-1 line-clamp-1 text-near-black">
              {hoveredBook.title}
            </h3>
            <p className="font-sans text-[11px] text-near-black/65 uppercase tracking-[0.16em] mb-3 truncate">
              {hoveredBook.author}
            </p>
            <div className="flex justify-between items-center text-xs font-medium text-near-black mb-3">
              <span className="px-2.5 py-0.5 bg-ivory rounded text-[10px] uppercase tracking-[0.14em]">
                {hoveredBook.genre}
              </span>
              <span className="tracking-wider">★ {hoveredBook.rating}</span>
            </div>
            <div className="text-[10px] font-medium text-near-black/70 uppercase tracking-[0.18em] flex items-center gap-2 pt-2.5 border-t border-near-black/10">
              Click volume to inspect <span className="text-sm leading-none">→</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Keyboard & Touch Accessible Shelf Index */}
      {books.length > 0 && (
        <div className="relative z-10 w-full pb-6 md:pb-8 px-4 sm:px-6 flex justify-center">
          <div
            aria-label="Bookshelf volumes"
            className="max-w-full overflow-x-auto flex items-center gap-2 py-1.5 px-2 rounded-full bg-white/75 backdrop-blur-md border border-near-black/10 shadow-sm"
          >
            {books.map((book) => {
              const isSelected = selectedBook?.id === book.id;
              return (
                <button
                  key={book.id}
                  type="button"
                  onClick={() => setSelectedBook(book)}
                  aria-label={`Inspect ${book.title} by ${book.author}`}
                  aria-pressed={isSelected}
                  className={`whitespace-nowrap px-3.5 py-1.5 rounded-full font-sans text-[10px] uppercase tracking-[0.14em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-near-black ${
                    isSelected
                      ? "bg-near-black text-ivory font-medium"
                      : "text-near-black/70 hover:text-near-black hover:bg-near-black/5"
                  }`}
                >
                  {book.title.length > 20 ? `${book.title.slice(0, 18)}…` : book.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Editorial Book Detail Drawer */}
      <BookDetailDrawer
        book={selectedBook}
        onClose={() => setSelectedBook(null)}
      />
    </section>
  );
}
