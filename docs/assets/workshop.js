"use strict";

// Pages, source links, and full-size images are also usable without JavaScript.
const $ = (selector) => document.querySelector(selector);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const toggle = $("#nav-toggle");
const smallScreen = matchMedia("(max-width: 880px)");
const menu = $("#main-nav");

function closeMenu() {
  toggle.setAttribute("aria-expanded", "false");
}
function resizeNavigation() {
  closeMenu();
  const chapters = $(".chapters");
  if (chapters) chapters.open = !smallScreen.matches;
}
toggle.hidden = false;
toggle.addEventListener("click", () => {
  const open = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!open));
  if (!open) menu.querySelector("a").focus({ preventScroll: true });
});
document.addEventListener("focusin", (event) => {
  if (!event.target.closest(".bar-inner")) closeMenu();
});
document.addEventListener("click", (event) => {
  if (!toggle.contains(event.target)) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    toggle.focus();
  }
});
smallScreen.addEventListener("change", resizeNavigation);
resizeNavigation();

const headings = all(".prose h2");
const outline = all(".outline a");
function highlightHeading() {
  const i = headings.findLastIndex((h) => h.getBoundingClientRect().top < 130);
  outline.forEach((link, index) => {
    if (index === i) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
if (outline.length) {
  highlightHeading();
  window.addEventListener("scroll", highlightHeading, { passive: true });
}
if ($(".syllabus")) {
  const nav = menu.querySelectorAll("a");
  function highlightOverview() {
    const index = $(".syllabus").getBoundingClientRect().top < 149 ? 1 : 0;
    nav[1 - index].removeAttribute("aria-current");
    nav[index].setAttribute("aria-current", index ? "location" : "page");
  }
  highlightOverview();
  window.addEventListener("scroll", highlightOverview, { passive: true });
}

// Completion is explicit. No conversation, API key, or search text is saved.
const chapters = all("[data-chapter]");
const lesson = document.body.dataset.lesson;
const complete = $("#complete");
const storageKey = "agentic-ai-101:completed:v1";
let done = new Set();
let storageOK = true;
function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    done = new Set(chapters.map((a) => a.dataset.chapter).filter((n) => saved.includes(n)));
  } catch {
    storageOK = false;
  }
  updateProgress();
}
function updateProgress() {
  if (!chapters.length) return;
  const progress = $(".progress");
  progress.hidden = false;
  $("[data-progress-label]").textContent = done.size + " of " + chapters.length + " complete";
  all("[data-step]").forEach((step) => step.classList.toggle("done", done.has(step.dataset.step)));
  chapters.forEach((link) => {
    const n = link.dataset.chapter;
    link.classList.toggle("done", done.has(n));
    if (link.closest(".chapters")) link.firstElementChild.textContent = done.has(n) ? "✓" : n;
  });
  if (complete) {
    $(".completion").hidden = false;
    const checked = done.has(lesson);
    complete.setAttribute("aria-pressed", String(checked));
    complete.querySelector("span").textContent = checked ? "Lesson complete" : "Mark lesson complete";
    $(".save-note").textContent = !storageOK
      ? "Storage unavailable. Progress only lasts on this page."
      : done.size === chapters.length
        ? "All lessons complete. You've built your first agent!"
        : checked
          ? "Saved in this browser. Click again to undo."
          : "Progress saves in this browser.";
  }
  const start = $("[data-start]");
  if (start) {
    const next = chapters.find((a) => !done.has(a.dataset.chapter));
    start.href = (next || chapters[0]).href;
    start.querySelector("span").textContent = !done.size
      ? "Start workshop"
      : next
        ? "Resume workshop"
        : "Review workshop";
  }
}
if (chapters.length) {
  loadProgress();
  window.addEventListener("pageshow", loadProgress);
  window.addEventListener("storage", loadProgress);
}
complete?.addEventListener("click", () => {
  if (done.has(lesson)) done.delete(lesson);
  else done.add(lesson);
  try {
    localStorage.setItem(storageKey, JSON.stringify([...done]));
  } catch {
    storageOK = false;
  }
  updateProgress();
});

// Use the original whitespace inside code blocks, including Python indentation.
all(".snippet").forEach((block) => {
  const button = document.createElement("button");
  button.type = "button";
  const code = block.querySelector("code");
  button.innerHTML =
    '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 5V4q0-2-2-2H4Q2 2 2 4v10q0 2 2 2h1"/></svg><span aria-live="polite">Copy</span>';
  const label = button.querySelector("span");
  let timer;
  button.addEventListener("click", async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.textContent);
      label.textContent = "Copied!";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label.textContent = "Selected. Use Copy";
    }
    timer = setTimeout(() => (label.textContent = "Copy"), 2300);
  });
  block.querySelector(".code-label").append(button);
});

const filters = all("[data-filter]");
filters.forEach((button) => {
  button.parentNode.hidden = false;
  button.addEventListener("click", () => {
    filters.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
    all(".example").forEach((card) => {
      card.hidden = button.dataset.filter !== "All" && card.dataset.app !== button.dataset.filter;
    });
  });
});

all("dialog").forEach((dialog) => {
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});
const viewer = $("#viewer");
const canvas = $(".canvas");
const picture = canvas.querySelector("img");
const zoom = $("#zoom-toggle");
let images, position;
function zoomImage(enabled, x = 0.5, y = 0.5) {
  canvas.classList.toggle("zoomed", enabled);
  zoom.setAttribute("aria-pressed", String(enabled));
  zoom.querySelector("span").textContent = enabled ? "Fit image" : "Zoom in";
  if (enabled) {
    canvas.scrollLeft = x * canvas.scrollWidth - canvas.clientWidth / 2;
    canvas.scrollTop = y * canvas.scrollHeight - canvas.clientHeight / 2;
  }
}
function displayImage(step) {
  position = (position + step + images.length) % images.length;
  const link = images[position];
  const image = link.querySelector("img");
  zoomImage(false);
  picture.src = image.src;
  picture.alt = image.alt;
  viewer.querySelector("a").href = link.href;
  $(".viewer-head span").textContent =
    images.length > 1 ? "Image " + (position + 1) + " of " + images.length : "Workshop image";
  $(".viewer-foot p").textContent = image.alt;
  $("#back").hidden = $("#forward").hidden = images.length < 2;
}
if (viewer.showModal) {
  all("[data-enlarge]").forEach((link) =>
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      images = all("[data-enlarge]").filter((a) => !a.closest("[hidden]"));
      position = images.indexOf(link);
      displayImage(0);
      viewer.showModal();
    }),
  );
  $("#back").addEventListener("click", () => displayImage(-1));
  $("#forward").addEventListener("click", () => displayImage(1));
  zoom.addEventListener("click", () => {
    zoomImage(!canvas.classList.contains("zoomed"));
    if (canvas.classList.contains("zoomed")) canvas.focus();
  });
  viewer.addEventListener("keydown", (event) => {
    if (canvas.classList.contains("zoomed") && event.target === canvas) return;
    if (event.key === "ArrowRight") displayImage(1);
    if (event.key === "ArrowLeft") displayImage(-1);
  });
  picture.addEventListener("click", (event) => {
    const rect = picture.getBoundingClientRect();
    const x = (event.clientX - rect.x) / rect.width;
    const y = (event.clientY - rect.y) / rect.height;
    zoomImage(!canvas.classList.contains("zoomed"), x, y);
  });
}

// Search the bundled index in memory, even when the site is opened with file://.
const search = $("#search");
const input = search.querySelector("input");
const results = $("#matches");
function findMatches() {
  const query = input.value.toLowerCase().trim().split(/\s+/);
  const matches = window.workshopSearch
    .map(([section, title, url, body]) => {
      const rank = query.map((word) =>
        title.toLowerCase().includes(word)
          ? 4
          : section.toLowerCase().includes(word)
            ? 2
            : body.toLowerCase().includes(word)
              ? 1
              : 0,
      );
      return { section, title, url, score: rank.includes(0) ? 0 : rank.reduce((a, b) => a + b) };
    })
    .filter((item) => (query[0] ? item.score : !item.url.includes("#")));
  results.replaceChildren();
  matches
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .forEach((item) => {
      const link = document.createElement("a");
      link.href = item.url;
      const category = document.createElement("small");
      category.textContent = item.section;
      link.append(category, item.title);
      link.addEventListener("click", () => search.close());
      results.append(link);
    });
  if (!matches.length) {
    const message = document.createElement("p");
    message.textContent = "No results. Try “calculator”, “traces”, or “MCP”.";
    results.append(message);
  }
  results.scrollTop = 0;
}
function openSearch() {
  input.value = "";
  findMatches();
  search.showModal();
  input.focus();
}
if (window.workshopSearch && search.showModal) {
  $("#open-search").hidden = false;
  $("#open-search").addEventListener("click", openSearch);
  input.addEventListener("input", findMatches);
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !$("dialog[open]") && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      openSearch();
    }
  });
  search.addEventListener("keydown", (event) => {
    const links = [input, ...results.querySelectorAll("a")];
    const index = links.indexOf(document.activeElement);
    if (event.key === "Enter" && index === 0) links[1]?.click();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      links[(index + (event.key === "ArrowDown" ? 1 : -1) + links.length) % links.length].focus();
    }
  });
}
// A learner can check the arithmetic without sending a prompt or calling a server.
const calculator = $(".calculator");
if (calculator) {
  const fields = all(".calculator input");
  const output = calculator.querySelector("output");
  const bar = calculator.querySelector(".timeline");
  function calculate() {
    const [lessons, minutes, pause] = fields.map((field) => field.valueAsNumber);
    const study = lessons * minutes;
    const breaks = (lessons - 1) * pause;
    const total = study + breaks;
    bar.hidden = true;
    if (fields.some((field) => !field.validity.valid)) {
      output.textContent =
        "Use whole numbers. Lessons and lesson length must be positive. Breaks can be zero.";
    } else if (!Number.isSafeInteger(total) || !Number.isSafeInteger(pause)) {
      output.textContent = "Try smaller numbers so the browser can calculate the exact total.";
    } else {
      bar.hidden = false;
      bar.firstElementChild.style.width = (100 * study) / total + "%";
      output.textContent =
        study + " min studying + " + breaks + " min on breaks = " + total + " min total";
    }
  }
  calculator.hidden = false;
  calculator.addEventListener("input", calculate);
  calculator.querySelector("button").addEventListener("click", () => {
    fields.forEach((field) => (field.value = field.defaultValue));
    calculate();
  });
  calculate();
}
