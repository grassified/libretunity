import { parse } from "../domain/contracts.ts";
function luminance(hex: string) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}
const families = {
  system: "system-ui, sans-serif",
  sans: "Bricolage, system-ui, sans-serif",
  serif: "Georgia, serif",
};
const marks = new Map([
  [
    "assets/voice-nav-light.svg",
    {
      night: "assets/voice-nav-dark.svg",
      icon: "assets/voice-favicon-light.svg",
      darkIcon: "assets/voice-favicon-dark.svg",
    },
  ],
  [
    "assets/ink.svg",
    {
      night: "assets/ink.svg",
      icon: "assets/ink.svg",
      darkIcon: "assets/ink.svg",
    },
  ],
]);
function mix(base: string, tint: string, percent: number) {
  return (
    "#" +
    [1, 3, 5]
      .map((i) =>
        Math.round(
          (parseInt(base.slice(i, i + 2), 16) * (100 - percent) +
            parseInt(tint.slice(i, i + 2), 16) * percent) /
            100,
        )
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}
export function appearance(yaml: string) {
  const theme = parse("theme", yaml);
  const logo = theme.logo ?? "assets/voice-nav-light.svg";
  const variants = marks.get(logo);
  if (!variants || theme.alt || theme.amoled)
    throw Error("Unsupported theme option or logo");
  const vars: Record<string, string> = {
    "--radius": theme.radius + "px",
    "--family": families[theme.font],
  };
  for (const mode of ["light", "dark"] as const) {
    const { surface, text, accent, focus } = theme[mode];
    const colors = {
      surface,
      text,
      accent,
      focus,
      sky: mix(surface, accent, 9),
      notice: mix(surface, focus, 7),
      secondary: mix(surface, text, 78),
    };
    for (const background of [surface, colors.sky, colors.notice]) {
      const bg = luminance(background) + 0.05;
      for (const color of [text, accent, focus, colors.secondary]) {
        const fg = luminance(color) + 0.05;
        if (Math.max(bg / fg, fg / bg) < 4.5)
          throw Error("Insufficient contrast in " + mode + " palette");
      }
    }
    for (const [name, color] of Object.entries(colors))
      vars["--" + mode + "-" + name] = color;
  }
  return {
    vars,
    logo,
    ...variants,
    name: theme.name,
    custom: theme.id !== "libre",
    localFont: theme.font === "sans",
  };
}
export function tokens(yaml: string) {
  return appearance(yaml).vars;
}
