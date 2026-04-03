// content/ui/selection/colors.ts
// Color management for the selection UI

export const colorMap: Record<string, string> = {
  yellow: "#ffff00",
  blue: "#3b82f6",
  red: "#ef4444",
  green: "#22c55e",
  pink: "#ec4899",
  purple: "#a855f7"
};

export const getColorHex = (colorName: string): string => {
  return colorMap[colorName] || colorMap.yellow;
};
