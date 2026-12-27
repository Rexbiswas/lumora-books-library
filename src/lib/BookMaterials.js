"use client";

import * as THREE from "three";

const coverTextureCache = new Map();
const coverLoadPromises = new Map();
const spineTextureCache = new Map();

let cachedPaperTexture = null;
let cachedWoodTexture = null;

/**
 * Loads and caches a book cover texture with proper sRGB color space.
 * Resolves to null on missing URL or CORS/network errors.
 */
export function loadCachedCoverTexture(url) {
  if (typeof window === "undefined" || !url) {
    return Promise.resolve(null);
  }
  if (coverTextureCache.has(url)) {
    return Promise.resolve(coverTextureCache.get(url));
  }
  if (coverLoadPromises.has(url)) {
    return coverLoadPromises.get(url);
  }

  const promise = new Promise((resolve) => {
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        texture.needsUpdate = true;
        coverTextureCache.set(url, texture);
        coverLoadPromises.delete(url);
        resolve(texture);
      },
      undefined,
      () => {
        coverTextureCache.set(url, null);
        coverLoadPromises.delete(url);
        resolve(null);
      }
    );
  });

  coverLoadPromises.set(url, promise);
  return promise;
}

/**
 * Returns a shared, cached CanvasTexture simulating stacked paper page edges.
 */
export function getPaperBlockTexture() {
  if (typeof document === "undefined") return null;
  if (cachedPaperTexture) return cachedPaperTexture;

  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#f4efe4";
  ctx.fillRect(0, 0, 64, 256);

  for (let y = 0; y < 256; y += 2) {
    const shade = (y % 6 === 0) ? "rgba(145, 130, 108, 0.22)" : "rgba(180, 168, 148, 0.14)";
    ctx.fillStyle = shade;
    ctx.fillRect(0, y, 64, 1);
  }

  // Subtle top/bottom edge shadow
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "rgba(80, 65, 45, 0.18)");
  grad.addColorStop(0.08, "rgba(80, 65, 45, 0)");
  grad.addColorStop(0.92, "rgba(80, 65, 45, 0)");
  grad.addColorStop(1, "rgba(80, 65, 45, 0.18)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  cachedPaperTexture = texture;
  return texture;
}

/**
 * Returns a shared, cached CanvasTexture for the warm walnut/oak shelf surface.
 */
export function getWoodShelfTexture() {
  if (typeof document === "undefined") return null;
  if (cachedWoodTexture) return cachedWoodTexture;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const baseGrad = ctx.createLinearGradient(0, 0, 512, 128);
  baseGrad.addColorStop(0, "#3a2719");
  baseGrad.addColorStop(0.5, "#4a3221");
  baseGrad.addColorStop(1, "#2f1f13");
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 512, 128);

  // Subtle wood grain striations
  for (let i = 0; i < 42; i++) {
    const y = (i / 42) * 128;
    ctx.strokeStyle = i % 3 === 0 ? "rgba(18, 10, 5, 0.28)" : "rgba(120, 82, 52, 0.14)";
    ctx.lineWidth = 1 + (i % 2);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + ((i % 5) - 2), 340, y - ((i % 4) - 1.5), 512, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  cachedWoodTexture = texture;
  return texture;
}

/**
 * Creates and caches a crisp editorial spine texture using the book's real title and author.
 */
export function getSpineTexture({ id, title, author, baseColor }) {
  if (typeof document === "undefined") return null;
  const cacheKey = `${id || title}-${baseColor}`;
  if (spineTextureCache.has(cacheKey)) {
    return spineTextureCache.get(cacheKey);
  }

  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Matte cloth background
  ctx.fillStyle = baseColor || "#2c3e50";
  ctx.fillRect(0, 0, 128, 512);

  // Subtle side-edge shading for rounded spine illusion
  const edgeGrad = ctx.createLinearGradient(0, 0, 128, 0);
  edgeGrad.addColorStop(0, "rgba(0, 0, 0, 0.28)");
  edgeGrad.addColorStop(0.22, "rgba(255, 255, 255, 0.08)");
  edgeGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.02)");
  edgeGrad.addColorStop(0.82, "rgba(0, 0, 0, 0.08)");
  edgeGrad.addColorStop(1, "rgba(0, 0, 0, 0.3)");
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, 128, 512);

  // Editorial gold/ivory foil bands at head and tail
  ctx.fillStyle = "rgba(245, 236, 214, 0.48)";
  ctx.fillRect(16, 36, 96, 2);
  ctx.fillRect(16, 44, 96, 1);
  ctx.fillRect(16, 468, 96, 1);
  ctx.fillRect(16, 474, 96, 2);

  // Vertical spine title
  const safeTitle = (title || "Untitled Volume").slice(0, 32);
  ctx.save();
  ctx.translate(64, 240);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = "rgba(250, 246, 236, 0.92)";
  ctx.font = "600 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(safeTitle, 0, 0, 320);
  ctx.restore();

  // Author surname/name near tail
  const safeAuthor = (author || "").split(" ").slice(-1)[0].slice(0, 16).toUpperCase();
  if (safeAuthor) {
    ctx.fillStyle = "rgba(250, 246, 236, 0.65)";
    ctx.font = "500 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(safeAuthor, 64, 442, 92);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  spineTextureCache.set(cacheKey, texture);
  return texture;
}

const fallbackCoverCache = new Map();

/**
 * Generates a refined printed hardcover CanvasTexture when an external cover URL is unavailable.
 */
export function getFallbackCoverTexture({ id, title, author, genre, baseColor = "#2c3e50" }) {
  if (typeof document === "undefined") return null;
  const cacheKey = `${id || title}-${baseColor}`;
  if (fallbackCoverCache.has(cacheKey)) {
    return fallbackCoverCache.get(cacheKey);
  }

  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 256, 384);

  // Subtle cloth sheen gradient
  const sheen = ctx.createLinearGradient(0, 0, 256, 384);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.1)");
  sheen.addColorStop(0.5, "rgba(0, 0, 0, 0)");
  sheen.addColorStop(1, "rgba(0, 0, 0, 0.28)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 256, 384);

  // Editorial gold-ivory border frame
  ctx.strokeStyle = "rgba(242, 232, 213, 0.45)";
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, 220, 348);
  ctx.strokeStyle = "rgba(242, 232, 213, 0.2)";
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, 208, 336);

  // Genre eyebrow
  ctx.fillStyle = "rgba(242, 232, 213, 0.65)";
  ctx.font = "600 11px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText((genre || "LUMORA EDITION").toUpperCase(), 128, 66);

  // Title wrapped cleanly
  ctx.fillStyle = "#f2e8d5";
  ctx.font = "500 22px Georgia, serif";
  const words = (title || "Untitled").split(/\s+/);
  const lines = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 176 && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  const startY = 155 - lines.length * 14;
  lines.slice(0, 4).forEach((ln, idx) => {
    ctx.fillText(ln, 128, startY + idx * 30);
  });

  // Author
  ctx.fillStyle = "rgba(242, 232, 213, 0.75)";
  ctx.font = "500 12px Inter, sans-serif";
  ctx.fillText((author || "").toUpperCase().slice(0, 26), 128, 326);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  fallbackCoverCache.set(cacheKey, texture);
  return texture;
}

let cachedClothBump = null;
let cachedWoodBump = null;

/**
 * Shared procedural linen/cloth weave bump texture for hardcover & spine PBR tactile micro-imperfections.
 */
export function getClothBumpTexture() {
  if (typeof document === "undefined") return null;
  if (cachedClothBump) return cachedClothBump;

  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 128, 128);

  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      const n = ((x * 37 + y * 91) % 32) - 16;
      const v = Math.min(255, Math.max(0, 128 + n));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 4);
  cachedClothBump = texture;
  return texture;
}

/**
 * Shared procedural dark walnut wood grain bump map for shelf PBR specular variation.
 */
export function getWoodBumpTexture() {
  if (typeof document === "undefined") return null;
  if (cachedWoodBump) return cachedWoodBump;

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#787878";
  ctx.fillRect(0, 0, 512, 128);

  for (let i = 0; i < 56; i++) {
    const y = (i / 56) * 128;
    const shade = i % 3 === 0 ? "#4c4c4c" : "#9c9c9c";
    ctx.strokeStyle = shade;
    ctx.lineWidth = 1 + (i % 2);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + ((i % 5) - 2), 340, y - ((i % 4) - 1.5), 512, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  cachedWoodBump = texture;
  return texture;
}
