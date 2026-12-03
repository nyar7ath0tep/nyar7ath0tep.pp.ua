(() => {
  const time = document.getElementById("year");
  if (time) time.dateTime = time.textContent = String(new Date().getFullYear());
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("main-navigation");
  if (!toggle || !nav) return;
  document.documentElement.classList.add("nav-ready");
  const compact = matchMedia("(max-width: 900px)");
  const setOpen = (open, returnFocus = false) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Закрити меню" : "Відкрити меню");
    if (returnFocus) toggle.focus();
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") setOpen(false, true); });
  document.addEventListener("click", (e) => { if (!nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false); });
  compact.addEventListener("change", () => setOpen(false));
})();
