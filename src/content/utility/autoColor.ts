// content/utility/autoColor.ts
import { Highlight } from "../../db/models";

// -----------------------------
// 🎨 COLOR AUTOMATION UTILITIES
// -----------------------------

// 🔹 Normalize hex (#fff → #ffffff, add #, fallback)
export function normalizeHex(hex: string): string {
  if (!hex) return "#ffff00";

  let clean = hex.trim().toLowerCase();

  if (!clean.startsWith("#")) clean = "#" + clean;

  if (clean.length === 4) {
    clean =
      "#" +
      clean[1] + clean[1] +
      clean[2] + clean[2] +
      clean[3] + clean[3];
  }

  return clean;
}

// 🔹 Convert hex → RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = normalizeHex(hex).slice(1);

  if (clean.length !== 6) return null;

  return {
    r: parseInt(clean.substring(0, 2), 16),
    g: parseInt(clean.substring(2, 4), 16),
    b: parseInt(clean.substring(4, 6), 16),
  };
}

// 🔹 Luminance (WCAG)
export function calculateLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5;

  const [rs, gs, bs] = [rgb.r, rgb.g, rgb.b].map((c) => {
    c /= 255;
    return c <= 0.03928
      ? c / 12.92
      : Math.pow((c + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

// 🔹 Contrast ratio
export function getContrastRatio(bg: string, text: string): number {
  const lum1 = calculateLuminance(bg);
  const lum2 = calculateLuminance(text);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
}

// 🔹 Visibility check
export function isTextVisible(
  backgroundColor: string,
  textColor: string,
  minRatio: number = 4.5
): boolean {
  return getContrastRatio(backgroundColor, textColor) >= minRatio;
}

// 🔹 Fast auto-pick (black/white)
export function predictAutoTextColor(backgroundColor: string): string {
  const lum = calculateLuminance(backgroundColor);
  return lum > 0.5 ? "#000000" : "#ffffff";
}

// 🔹 Opposite color (UI suggestion only)
export function getOppositeColor(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return "#ffffff";

  const toHex = (v: number) =>
    v.toString(16).padStart(2, "0");

  return `#${toHex(255 - rgb.r)}${toHex(255 - rgb.g)}${toHex(255 - rgb.b)}`;
}

// -----------------------------
// 🧠 HIGH-LEVEL UTILITIES
// -----------------------------

// 🔹 Final decision engine
export function getEffectiveTextColor(highlight: Highlight): string {
  const bg = normalizeHex(highlight.color);

  if (highlight.textColor) {
    const text = normalizeHex(highlight.textColor);

    if (isTextVisible(bg, text)) {
      return text;
    }
  }

  return predictAutoTextColor(bg);
}

// 🔹 Suggest options for UI
export function suggestTextColors(backgroundColor: string) {
  const bg = normalizeHex(backgroundColor);

  const auto = predictAutoTextColor(bg);
  const opposite = getOppositeColor(bg);

  return {
    auto,
    opposite,
    autoIsVisible: isTextVisible(bg, auto),
    oppositeIsVisible: isTextVisible(bg, opposite),
  };
}