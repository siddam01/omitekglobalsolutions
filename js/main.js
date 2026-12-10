const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  });
});

const slides = Array.from(document.querySelectorAll(".slide"));
const dots = document.getElementById("slide-dots");
let index = 0;

slides.forEach((slide, i) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.setAttribute("aria-label", slide.id || "Slide " + (i + 1));
  dot.addEventListener("click", () => show(i));
  dots.appendChild(dot);
});

function show(next) {
  index = (next + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    const on = i === index;
    slide.classList.toggle("is-active", on);
    slide.toggleAttribute("hidden", !on);
  });
  dots.querySelectorAll("button").forEach((dot, i) => {
    dot.setAttribute("aria-selected", i === index ? "true" : "false");
  });
  document.querySelectorAll(".site-nav a").forEach((link) => {
    link.classList.toggle("is-on", link.getAttribute("href") === "#" + slides[index].id);
  });
}

document.getElementById("slide-prev").addEventListener("click", () => show(index - 1));
document.getElementById("slide-next").addEventListener("click", () => show(index + 1));

document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") show(index + 1);
  if (event.key === "ArrowLeft") show(index - 1);
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = (link.getAttribute("href") || "").slice(1);
    const found = slides.findIndex((slide) => slide.id === id);
    if (found >= 0) {
      event.preventDefault();
      show(found);
      const need = link.dataset.need;
      const select = document.querySelector("#contact-form select[name='need']");
      if (need && select) select.value = need;
    }
  });
});

show(0);

document.querySelectorAll(".tabs[role='tablist']").forEach((list) => {
  const tabs = Array.from(list.querySelectorAll("[role='tab']"));
  const note = document.getElementById(list.dataset.note);

  function select(tab) {
    tabs.forEach((other) => {
      const on = other === tab;
      other.setAttribute("aria-selected", on ? "true" : "false");
      other.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(other.getAttribute("aria-controls"));
      panel.hidden = !on;
      if (on) panel.scrollLeft = 0;
    });
    if (note) note.textContent = tab.dataset.note;
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.stopPropagation();
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
});

const track = document.getElementById("hero-track");
const frames = Array.from(track.querySelectorAll(".hero-frame"));
const kicker = document.getElementById("hero-kicker");
const heroLine = document.getElementById("hero-line");
const heroDots = document.getElementById("hero-dots");
const heroBar = document.getElementById("hero-progress");
const reel = track.parentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let heroIndex = 0;
let heroTimer;

frames.forEach((frame, i) => {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", frame.dataset.title);
  button.addEventListener("click", () => goHero(i, true));
  heroDots.appendChild(button);
});

function sizeHero() {
  const width = reel.clientWidth;
  frames.forEach((frame) => {
    frame.style.width = width + "px";
  });
  track.style.transition = "none";
  track.style.transform = "translateX(" + (-heroIndex * width) + "px)";
  requestAnimationFrame(() => {
    track.style.transition = "";
  });
}

function kickHeroBar() {
  heroBar.classList.remove("run");
  void heroBar.offsetWidth;
  if (!reduceMotion) heroBar.classList.add("run");
}

function goHero(next, fromUser) {
  heroIndex = (next + frames.length) % frames.length;
  const frame = frames[heroIndex];
  track.style.transform = "translateX(" + (-heroIndex * reel.clientWidth) + "px)";
  kicker.textContent = frame.dataset.title;
  heroLine.textContent = frame.dataset.line;
  heroDots.querySelectorAll("button").forEach((dot, i) => {
    dot.setAttribute("aria-selected", i === heroIndex ? "true" : "false");
  });
  kickHeroBar();
  if (fromUser) startHero();
}

function startHero() {
  clearInterval(heroTimer);
  if (reduceMotion) return;
  heroTimer = setInterval(() => {
    const home = document.getElementById("top");
    if (!home.classList.contains("is-active") || document.hidden) return;
    goHero(heroIndex + 1, false);
  }, 5000);
}

sizeHero();
goHero(0, false);
startHero();
window.addEventListener("resize", sizeHero);

const form = document.getElementById("contact-form");
const note = document.getElementById("form-note");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get("name") || "").trim();
  const email = String(data.get("email") || "").trim();
  const need = String(data.get("need") || "").trim();
  const message = String(data.get("message") || "").trim();

  if (!name || !email || !message || !email.includes("@")) {
    note.textContent = "Add your name, a valid email, and a short message.";
    note.classList.add("form-error");
    return;
  }

  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Need: ${need}`,
    "",
    message
  ].join("\n");

  const href = `mailto:omitekglobalsolutions@gmail.com?subject=${encodeURIComponent("Project enquiry — " + need)}&body=${encodeURIComponent(body)}`;
  note.classList.remove("form-error");
  note.textContent = "Opening your mail app…";
  window.location.href = href;
});
