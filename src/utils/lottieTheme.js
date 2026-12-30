import botError404Raw from "../assets/bot-error-404.json";
import { darkTheme, lightTheme } from "../theme/tokens";

const cachedVariants = new Map();

function hexToLottieRgba(hex, alpha = 1) {
  const clean = String(hex).replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [
    Number(r.toFixed(4)),
    Number(g.toFixed(4)),
    Number(b.toFixed(4)),
    alpha,
  ];
}

function lottieRgbToHex(arr) {
  const [r, g, b] = arr
    .slice(0, 3)
    .map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255));
  return (
    "#" +
    [r, g, b]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

// Keep screen LCD dark and robot eye white/dark in both themes for natural contrast
const SCREEN_TEXT_LAYERS = new Set([
  "Layer 17",
  "Layer 18",
  "Layer 19",
  "Layer 20",
  "Layer 21",
  "Layer 22",
]);

const SCREEN_BODY_LAYERS = new Set(["Layer 23", "Layer 25"]);

function getPaletteForTheme(themeName) {
  if (themeName === "dark") {
    return {
      // Original #1A2E35 (Oops!, limbs, head, springs, bolts) -> crisp white on dark card
      "#1A2E35": darkTheme.textPrimary,
      // Original #007CFF (4 0 4 digits, robot body shell, outer ring) -> Sweety electric lime
      "#007CFF": darkTheme.primary,
      // Original #000000 (tiny shadow accents) -> deep charcoal
      "#000000": darkTheme.background,
      // Original #FFFFFF (non-eye details inside 0) -> subtle dark surface tone
      "#FFFFFF": darkTheme.surface,
      // Original subtle background gears/panels -> elevated dark neutrals blending into #303330 card
      "#F5F5F5": "#343833",
      "#F0F0F0": "#383B37",
      "#ECECEC": "#3D413C",
      "#E1E1E1": darkTheme.border,
      // Special layers
      screenBody: darkTheme.background,
      screenText: darkTheme.primary,
      eyeSclera: darkTheme.textPrimary,
      pupil: darkTheme.background,
    };
  }

  return {
    // Original #1A2E35 (Oops!, limbs, head, screen, springs, bolts) -> Sweety dark ink
    "#1A2E35": lightTheme.textPrimary,
    // Original #007CFF (4 0 4 digits, robot body shell) -> harmonious cool charcoal-slate
    "#007CFF": "#555C54",
    // Original #000000 -> dark ink
    "#000000": lightTheme.textPrimary,
    // Original #FFFFFF -> crisp white
    "#FFFFFF": lightTheme.surface,
    // Original subtle background gears/panels -> warm Sweety off-white neutrals
    "#F5F5F5": lightTheme.background,
    "#F0F0F0": lightTheme.secondaryBackground,
    "#ECECEC": "#E7E6DC",
    "#E1E1E1": lightTheme.border,
    // Special layers
    screenBody: lightTheme.textPrimary,
    screenText: lightTheme.primary,
    eyeSclera: lightTheme.surface,
    pupil: lightTheme.textPrimary,
  };
}

function remapColorForLayer(hex, layerName, palette) {
  if (SCREEN_TEXT_LAYERS.has(layerName)) {
    return palette.screenText;
  }
  if (SCREEN_BODY_LAYERS.has(layerName) && hex === "#1A2E35") {
    return palette.screenBody;
  }
  if (layerName === "eye" && hex === "#FFFFFF") {
    return palette.eyeSclera;
  }
  if (layerName === "PUPIL" && hex === "#1A2E35") {
    return palette.pupil;
  }
  return palette[hex] || hex;
}

function walkShapes(node, layerName, palette) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((item) => walkShapes(item, layerName, palette));
    return;
  }

  if (
    (node.ty === "fl" || node.ty === "st") &&
    node.c &&
    Array.isArray(node.c.k) &&
    typeof node.c.k[0] === "number"
  ) {
    const sourceHex = lottieRgbToHex(node.c.k);
    const alpha = node.c.k.length >= 4 ? node.c.k[3] : 1;
    const targetHex = remapColorForLayer(sourceHex, layerName, palette);
    if (targetHex !== sourceHex) {
      node.c.k = hexToLottieRgba(targetHex, alpha);
    }
  }

  Object.values(node).forEach((value) => walkShapes(value, layerName, palette));
}

/**
 * Returns a cached, theme-matched copy of the Bot Error 404 Lottie JSON.
 * Preserves 100% of original layers, curves, keyframes, and timing.
 */
export function getThemedBot404(themeName = "light") {
  const key = themeName === "dark" ? "dark" : "light";
  if (cachedVariants.has(key)) {
    return cachedVariants.get(key);
  }

  const cloned = JSON.parse(JSON.stringify(botError404Raw));
  const palette = getPaletteForTheme(key);

  (cloned.layers || []).forEach((layer) => {
    walkShapes(layer.shapes, layer.nm || "", palette);
  });

  (cloned.assets || []).forEach((asset) => {
    (asset.layers || []).forEach((layer) => {
      walkShapes(layer.shapes, layer.nm || "", palette);
    });
  });

  cachedVariants.set(key, cloned);
  return cloned;
}
