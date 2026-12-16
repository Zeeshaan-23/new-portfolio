/**
 * Pull three vivid colours out of an album cover for the Spotify stage
 * backdrop. Runs in the browser with a CORS-enabled canvas; falls back to a
 * fixed palette when the cover cannot be read.
 */

const FALLBACK_COLORS = ['#1ed760', '#3b6ef5', '#c03bd6'];
const cache = new Map();

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return [h, s, l];
}

function hslToHex(h, s, l) {
  const hue = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = l - c / 2;
  let rgb;
  if (hue < 60) rgb = [c, x, 0];
  else if (hue < 120) rgb = [x, c, 0];
  else if (hue < 180) rgb = [0, c, x];
  else if (hue < 240) rgb = [0, x, c];
  else if (hue < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  const toHex = (value) => Math.round((value + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(rgb[0])}${toHex(rgb[1])}${toHex(rgb[2])}`;
}

function hueDistance(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load album cover'));
    img.src = url;
  });
}

function buildPalette(img) {
  const size = 48;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return FALLBACK_COLORS;
  ctx.drawImage(img, 0, 0, size, size);

  let pixels;
  try {
    pixels = ctx.getImageData(0, 0, size, size).data;
  } catch {
    return FALLBACK_COLORS;
  }

  const bins = new Map();
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3] < 200) continue;
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    const [h, s, l] = rgbToHsl(r, g, b);
    if (l < 0.07 || l > 0.95 || s < 0.12) continue;
    const bin = Math.floor(h / 20) % 18;
    const weight = s * (1 - Math.abs(l - 0.5) * 0.9);
    const entry = bins.get(bin) || { weight: 0, r: 0, g: 0, b: 0 };
    entry.weight += weight;
    entry.r += r * weight;
    entry.g += g * weight;
    entry.b += b * weight;
    bins.set(bin, entry);
  }

  const candidates = [...bins.values()]
    .filter((entry) => entry.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .map((entry) => {
      const [h, s, l] = rgbToHsl(entry.r / entry.weight, entry.g / entry.weight, entry.b / entry.weight);
      return {
        h,
        hex: hslToHex(h, clamp(s + 0.18, 0.55, 0.95), clamp(l, 0.44, 0.6))
      };
    });

  const picked = [];
  if (candidates.length > 0) picked.push(candidates[0]);

  // Farthest-point pick: each new colour is as far from the chosen hues as
  // possible, so the three splotches never end up the same shade.
  while (picked.length < 3 && picked.length < candidates.length) {
    let best = null;
    let bestDistance = -1;
    for (const candidate of candidates) {
      if (picked.includes(candidate)) continue;
      const distance = Math.min(...picked.map((p) => hueDistance(p.h, candidate.h)));
      if (distance > bestDistance) {
        bestDistance = distance;
        best = candidate;
      }
    }
    if (!best || bestDistance < 24) break;
    picked.push(best);
  }

  if (picked.length === 0) return FALLBACK_COLORS;

  const colors = picked.map((p) => p.hex);
  let turn = 1;
  while (colors.length < 3 && turn < 12) {
    const hue = picked[0].h + turn * 100;
    if (picked.every((p) => hueDistance(p.h, hue) >= 35)) {
      colors.push(hslToHex(hue, 0.72, 0.52));
    }
    turn += 1;
  }
  return colors;
}

export async function extractAlbumColors(url) {
  if (!url) return FALLBACK_COLORS;
  if (cache.has(url)) return cache.get(url);
  try {
    const img = await loadImage(url);
    const colors = buildPalette(img);
    cache.set(url, colors);
    return colors;
  } catch {
    return FALLBACK_COLORS;
  }
}

export { FALLBACK_COLORS };
