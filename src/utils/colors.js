export function getStringColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  // Generate a hue value between 0 and 360
  const h = Math.abs(hash) % 360;
  
  // Use constant saturation and lightness for consistent aesthetics
  const s = 80;
  const l = 60;

  // Derive HSL strings for different opacity levels
  return {
    color: `hsl(${h}, ${s}%, ${l}%)`,
    bg: `hsl(${h}, ${s}%, ${l}%, 0.15)`,
    border: `hsl(${h}, ${s}%, ${l}%, 0.3)`
  };
}
