try {
  const mode = localStorage.getItem("libretunity.appearance");
  if (mode === "light" || mode === "dark")
    document.documentElement.dataset.mode = mode;
} catch {
  // Storage may be unavailable in private contexts.
}
document.documentElement.classList.add("enhanced");
