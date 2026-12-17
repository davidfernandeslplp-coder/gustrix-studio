const translate = (key) => window.ui?.[key] || key;
const box = document.querySelector("#lightbox");
document.querySelectorAll("[data-image]").forEach((button) =>
  button.addEventListener("click", () => {
    box.querySelector("img").src = button.dataset.image;
    box.showModal();
  }),
);
box.querySelector(".close").addEventListener("click", () => box.close());
box.addEventListener("click", (event) => {
  if (event.target === box) box.close();
});
const stories = document.querySelector(".stories");
if (stories) {
  const slides = [...stories.querySelectorAll(".portal-slide")],
    dots = [...stories.querySelectorAll(".story-dot")],
    pause = stories.querySelector(".story-pause");
  let current = 0,
    timer,
    paused = false,
    start = null,
    suppressClick = false;
  const schedule = () => {
    clearTimeout(timer);
    if (slides.length > 1 && !paused && !document.hidden)
      timer = setTimeout(() => show(current + 1), 5000);
  };
  const show = (index) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => (s.inert = i !== current));
    dots.forEach((d, i) =>
      d.setAttribute("aria-pressed", String(i === current)),
    );
    schedule();
  };
  dots.forEach((d, i) => d.addEventListener("click", () => show(i)));
  pause?.addEventListener("click", () => {
    paused = !paused;
    pause.textContent = paused ? "▶" : "Ⅱ";
    pause.setAttribute(
      "aria-label",
      paused ? translate("Retomar troca automática") : translate("Pausar troca automática"),
    );
    schedule();
  });
  stories.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || event.target.closest("button")) return;
    start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    clearTimeout(timer);
    suppressClick = false;
    stories.classList.add("dragging");
  });
  window.addEventListener("pointerup", (event) => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y;
    start = null;
    stories.classList.remove("dragging");
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      suppressClick = true;
      show(current + (dx < 0 ? 1 : -1));
      setTimeout(() => (suppressClick = false), 300);
    } else schedule();
  });
  window.addEventListener("pointercancel", () => {
    start = null;
    stories.classList.remove("dragging");
    schedule();
  });
  stories.addEventListener(
    "click",
    (event) => {
      if (suppressClick) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true,
  );
  stories.addEventListener("dragstart", (event) => event.preventDefault());
  stories.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      show(current + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  document.addEventListener("visibilitychange", schedule);
  schedule();
}

const gameNav = document.querySelector(".world nav");
if (gameNav) {
  const panels = [
    ...document.querySelectorAll(".world:not(.maroven) .scene, .world .reading"),
  ];
  if (!gameNav.children.length) {
    panels.forEach((panel, i) => {
      const button = document.createElement("button");
      button.textContent = panel.querySelector("img").alt;
      button.dataset.index = String(i + 1).padStart(2, "0");
      gameNav.append(button);
    });
  }
  const controls = [...gameNav.children];
  function selectPanel(i) {
    panels.forEach((panel, j) => {
      panel.hidden = i !== j;
      controls[j].setAttribute("aria-pressed", String(i === j));
    });
    const camera = document.querySelector(".signal span");
    if (camera) camera.textContent = "CAM " + controls[i].dataset.index;
  }
  controls.forEach((button, i) =>
    button.addEventListener("click", () => selectPanel(i)),
  );
  if (controls.length) selectPanel(0);
}

const contactPanel = document.querySelector("#contact-panel");
if (contactPanel?.showModal) {
  document.querySelector("#show-contact").addEventListener("click", (event) => {
    event.preventDefault();
    contactPanel.showModal();
  });
  contactPanel.addEventListener("click", (event) => {
    if (event.target !== contactPanel) return;
    const rect = contactPanel.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) contactPanel.close();
  });
}
document.querySelectorAll(".copy-email").forEach((button) => {
  let timer;
  button.addEventListener("click", async () => {
    const address = button.previousElementSibling;
    try {
      await navigator.clipboard.writeText(address.textContent);
      button.textContent = translate("Copiado ✓");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = translate("Copie o texto selecionado");
    }
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = translate("Copiar e-mail"); }, 3500);
  });
});

const language = document.querySelector(".language select");
if (language) {
  const current = language.value;
  const supported = [...language.options].map(option => option.value);
  const pagePath = current === "pt" ? location.pathname : location.pathname.slice(3);
  const switchLanguage = (next) => {
    const prefix = next === "pt" ? "" : "/" + next;
    location.replace(prefix + pagePath + (location.search === "?original=pt" ? "" : location.search) + location.hash);
  };
  language.addEventListener("change", () => {
    try { localStorage.setItem("gustrix-lang", language.value); } catch {}
    switchLanguage(language.value);
  });
  if (current === "pt" && new URLSearchParams(location.search).get("original") !== "pt") {
    let preferred;
    try { preferred = localStorage.getItem("gustrix-lang"); } catch {}
    const browser = (navigator.languages || [navigator.language])
      .map(code => code.split("-")[0]).find(code => supported.includes(code));
    const next = preferred || browser;
    if (next && next !== current && supported.includes(next)) switchLanguage(next);
  }
}

const stats = document.querySelector("#stats");
if (stats) {
  const id = stats.dataset.id;
  let choice;
  try { choice = localStorage.getItem("gustrix-stats"); } catch {}
  const start = () => {
    if (window.gtag) return;
    window.dataLayer = [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id, {
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(tag);
    document.addEventListener("click", event => {
      const link = event.target.closest("a");
      if (!link) return;
      const play = link.hostname === "play.google.com";
      if (!play && !link.matches(".game-card,.portal-slide")) return;
      const slug = (play ? location.pathname : link.pathname).split("/").pop().replace(".html", "");
      window.gtag("event", play ? "google_play_click" : "game_click", {
        game: slug, source_area: play ? "game" : link.matches(".game-card") ? "catalog" : "banner"
      });
    });
  };
  if (choice === "yes") start();
  stats.hidden = Boolean(choice);
  document.querySelector("#stats-settings").onclick = () => { stats.hidden = false; };
  stats.querySelectorAll("button").forEach(button => button.onclick = () => {
    try { localStorage.setItem("gustrix-stats",button.value); } catch {}
    stats.hidden = true;
    window["ga-disable-" + id] = button.value === "no";
    if (button.value === "yes") start();
  });
}
