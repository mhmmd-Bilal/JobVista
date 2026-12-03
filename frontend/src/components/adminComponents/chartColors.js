// Categorical chart palette, validated for lightness, chroma, colour-blind separation (worst ΔE 9.7) and 3:1 contrast on white.
// Colour follows the entity, never its position: users are always green, recruiters always vermilion, etc.
export const SERIES = [
  { key: "users", label: "Users", color: "#21946a" },
  { key: "recruiters", label: "Recruiters", color: "#d9532c" },
  { key: "posts", label: "Posts", color: "#4a6fc0" },
  { key: "jobs", label: "Jobs", color: "#a87b12" },
];

export const colorOf = (key) => SERIES.find((s) => s.key === key)?.color || "#8b8e86";
export const labelOf = (key) => SERIES.find((s) => s.key === key)?.label || key;
