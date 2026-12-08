const CATEGORY_THEMES = {
  HEALTH: {
    accent: "#10b981",
    badgeBg: "#059669",
    badgeText: "#ffffff",
    softBg: "rgba(16, 185, 129, 0.12)",
    borderTint: "rgba(16, 185, 129, 0.38)",
  },
  TECHNOLOGY: {
    accent: "#7c3aed",
    badgeBg: "#5d01fc",
    badgeText: "#ffffff",
    softBg: "rgba(93, 1, 252, 0.12)",
    borderTint: "rgba(93, 1, 252, 0.38)",
  },
  POLITICS: {
    accent: "#f43f5e",
    badgeBg: "#e11d48",
    badgeText: "#ffffff",
    softBg: "rgba(225, 29, 72, 0.12)",
    borderTint: "rgba(225, 29, 72, 0.38)",
  },
  WORLD: {
    accent: "#3b82f6",
    badgeBg: "#2563eb",
    badgeText: "#ffffff",
    softBg: "rgba(37, 99, 235, 0.12)",
    borderTint: "rgba(37, 99, 235, 0.38)",
  },
  ENTERTAINMENT: {
    accent: "#ffaa00",
    badgeBg: "#ffaa00",
    badgeText: "#09090b",
    softBg: "rgba(255, 170, 0, 0.15)",
    borderTint: "rgba(255, 170, 0, 0.45)",
  },
  DAILY: {
    accent: "#06b6d4",
    badgeBg: "#0891b2",
    badgeText: "#ffffff",
    softBg: "rgba(8, 145, 178, 0.12)",
    borderTint: "rgba(8, 145, 178, 0.38)",
  },
};

const DEFAULT_THEME = {
  accent: "#7c3aed",
  badgeBg: "#5d01fc",
  badgeText: "#ffffff",
  softBg: "rgba(93, 1, 252, 0.12)",
  borderTint: "rgba(93, 1, 252, 0.38)",
};

export function getCategoryTheme(category = "") {
  const key = String(category).trim().toUpperCase();
  return CATEGORY_THEMES[key] || DEFAULT_THEME;
}