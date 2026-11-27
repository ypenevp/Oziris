import { palettes } from "@/theme/palettes";

export default function applyPrefs({ theme, contrast, textScale, language }) {
  const root = document.documentElement;
  const isDark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const isMore =
    contrast === "more" ||
    (contrast === "system" && window.matchMedia("(prefers-contrast: more)").matches);

  const palette = palettes[`${isDark ? "dark" : "light"}${isMore ? "More" : ""}`];
  for (const [name, value] of Object.entries(palette)) {
    root.style.setProperty(name, value);
  }

  root.style.colorScheme = isDark ? "dark" : "light";
  root.style.fontSize = `${textScale * 100}%`;
  root.lang = language;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", palette["--color-bg"]);
}
