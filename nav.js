// Site navigation: mobile menu toggle + current-page marking.
// Presentation only; no product state lives here. Pages also carry a static
// aria-current="page", so the marker is right even before this runs.
const menuBtn = document.querySelector("#menuBtn");
const siteNav = document.querySelector("#siteNav");
if (menuBtn && siteNav) {
  menuBtn.addEventListener("click", () => {
    const open = siteNav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      siteNav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });
}
// Cloudflare Pages serves clean URLs (/academy) while hrefs keep .html;
// normalize both sides so the current-page underline survives either form.
const norm = (p) => (p.split("/").pop() || "index").replace(/\.html$/, "") || "index";
const page = norm(location.pathname);
for (const a of document.querySelectorAll("#siteNav a")) {
  if (norm(a.getAttribute("href") || "") === page) a.setAttribute("aria-current", "page");
  else a.removeAttribute("aria-current");
}
