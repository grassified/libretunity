{
  const root = document.documentElement;
  for (const option of document.querySelectorAll('input[name="appearance"]')) {
    option.checked = option.value === (root.dataset.mode || "system");
    option.addEventListener("change", () => {
      root.dataset.mode = option.value;
      try {
        if (option.value === "system")
          localStorage.removeItem("libretunity.appearance");
        else localStorage.setItem("libretunity.appearance", option.value);
      } catch {
        // The current document can still change appearance.
      }
    });
  }
  const input = document.querySelector("input[type=search]");
  if (input) {
    const rows = document.querySelectorAll("[data-search]");
    const fold = (s) => s.trim().normalize("NFC").toLocaleLowerCase(root.lang);
    const filter = () => {
      const needle = fold(input.value);
      let count = 0;
      for (const row of rows) {
        row.hidden = !fold(row.dataset.search).includes(needle);
        if (!row.hidden) count++;
      }
      document.querySelector("#total").textContent = String(count);
      if (root.lang === "en")
        document.querySelector("#unit").textContent =
          count === 1 ? "opportunity" : "opportunities";
      document.querySelector("#empty").hidden = count !== 0;
    };
    input.addEventListener("input", filter);
    window.addEventListener("pageshow", filter);
    document.querySelector("#reset").addEventListener("click", () => {
      input.value = "";
      filter();
      input.focus();
    });
    filter();
  }
}
