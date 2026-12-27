(function () {
  const toggle = document.querySelector(".site-nav .menu-toggle");
  const menu = document.getElementById("siteMenu");
  if (!toggle || !menu) return;
  function close() {
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", event => {
    if (!event.target.closest(".site-nav")) close();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") close();
  });
})();
