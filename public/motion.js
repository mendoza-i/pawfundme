// The movement that CSS cannot do alone. Styles are in motion.css.
import { heart } from "./ui.js";

const calm = matchMedia("(prefers-reduced-motion: reduce)");

// Little hearts that rise behind the mascots: [left, size, wait, sideways drift, turn].
export const heroHearts = `<span class="hero-hearts" aria-hidden="true">${[
  ["12%", "16px", "0s", "-26px", "-18deg"],
  ["84%", "20px", "-1.6s", "22px", "16deg"],
  ["30%", "12px", "-3s", "-34px", "-10deg"],
  ["70%", "14px", "-4.4s", "30px", "20deg"],
  ["50%", "18px", "-5.7s", "12px", "-14deg"],
]
  .map(
    ([x, size, wait, sway, turn]) =>
      `<span style="--x:${x};--size:${size};--wait:${wait};--sway:${sway};--turn:${turn}">${heart}</span>`,
  )
  .join("")}</span>`;

// The "Meet Luna" note on the home page takes turns introducing each animal.
let turn;
function introduceAnimals(animals) {
  clearInterval(turn);
  const note = document.querySelector(".floating-note");
  if (!note || animals.length < 2 || calm.matches) return;
  const image = note.querySelector(".round-icon img");
  const name = note.querySelector("b");
  const button = note.querySelector("a");
  let i = Math.max(0, animals.findIndex((a) => button.hash === "#/animal/" + a.id));
  turn = setInterval(async () => {
    // Hold still while someone is pointing at it, using it, or on another tab.
    if (document.hidden || note.matches(":hover, :focus-within")) return;
    const a = animals[(i = (i + 1) % animals.length)];
    const parts = [image, name];
    await Promise.all(
      parts.map(
        (el) =>
          el.animate({ opacity: 0, translate: "0 -8px" }, { duration: 220, fill: "forwards" })
            .finished,
      ),
    ).catch(() => {});
    image.src = a.image?.startsWith("/media/") ? a.image : "/" + (a.image || "biscuit") + ".svg";
    image.alt = "Picture of " + a.name;
    name.textContent = "Meet " + a.name;
    button.hash = "/animal/" + a.id;
    button.setAttribute("aria-label", "Meet " + a.name);
    parts.forEach((el) => {
      el.getAnimations().forEach((x) => x.cancel());
      el.animate({ opacity: [0, 1], translate: ["0 10px", "0 0"] }, { duration: 320, easing: "ease-out" });
    });
  }, 4000);
}

// Sections below the fold rise into place the first time they are seen.
let watcher;
function revealOnView() {
  watcher?.disconnect();
  if (calm.matches || !("IntersectionObserver" in window)) return;
  watcher = new IntersectionObserver(
    (entries) =>
      entries
        .filter((e) => e.isIntersecting)
        .forEach((e, n) => {
          watcher.unobserve(e.target);
          e.target.style.setProperty("--reveal-delay", n * 0.08 + "s");
          e.target.classList.remove("reveal-wait");
          e.target.classList.add("reveal");
          e.target.querySelectorAll(".progress").forEach((p) => p.classList.add("reveal-bar"));
        }),
    { rootMargin: "0px 0px -6% 0px" },
  );
  document
    .querySelectorAll(
      ".section-top, .grid > *, .impact-intro, .impact-body, .transparency-banner > *, .shelter-cta > *, .adoption-promo, .sp-card, .timeline > *",
    )
    .forEach((el) => {
      if (el.getBoundingClientRect().top + scrollY < innerHeight) return;
      el.classList.add("reveal-wait");
      watcher.observe(el);
    });
}

// Call after each render. Entrances play only when the page changes, not on every search keystroke.
let lastPage;
export function animatePage(page, animals) {
  const app = document.querySelector("#app");
  const isNew = page !== lastPage;
  lastPage = page;
  app.classList.toggle("page-enter", isNew);
  introduceAnimals(animals);
  if (isNew) revealOnView();
  else watcher?.disconnect();
}
