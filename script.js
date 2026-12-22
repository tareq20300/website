"use strict";

// The HTML holds the visible copy. These are labels that change after interaction.
const labels = {
  ar: {
    title: document.title,
    description: document.querySelector('meta[name="description"]').content,
    navigation: "التنقل الرئيسي",
    language: "Switch to English",
    light: "تفعيل الوضع الفاتح",
    dark: "تفعيل الوضع الداكن",
    open: "فتح القائمة",
    close: "إغلاق القائمة",
    print: "افتح نافذة الطباعة واختر حفظ بصيغة PDF",
    copied: "تم نسخ البريد الإلكتروني.",
    manual: "تعذّر النسخ التلقائي. انسخ عنوان البريد المحدّد يدويًا."
  },
  en: {
    title: "Tareq Al-Turki | CV",
    description: "Tareq Al-Turki, a high school student in Madinah. Programming projects, skills and Mawhiba programs and competitions.",
    navigation: "Main navigation",
    language: "التبديل إلى العربية",
    light: "Switch to light mode",
    dark: "Switch to dark mode",
    open: "Open menu",
    close: "Close menu",
    print: "Open the print dialog and choose Save as PDF",
    copied: "Email address copied.",
    manual: "Couldn’t copy automatically. Copy the selected address manually."
  }
};

const languageButton = document.querySelector("#lang");
const themeButton = document.querySelector("#theme");
const printButton = document.querySelector("#print");
const menuButton = document.querySelector("#menu");
const header = document.querySelector(".site-header");
const navigation = document.querySelector("#navigation");
const message = document.querySelector('[role="status"]');

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The current page still reflects the choice when storage is blocked.
  }
}

function updateLabels() {
  const text = labels[root.lang];
  document.title = text.title;
  document.querySelector('meta[name="description"]').content = text.description;
  document.querySelector('meta[name="theme-color"]').content =
    getComputedStyle(root).getPropertyValue("--paper").trim();

  navigation.setAttribute("aria-label", text.navigation);
  languageButton.lang = root.lang === "ar" ? "en" : "ar";
  languageButton.querySelector("span").textContent = root.lang === "ar" ? "EN" : "عربي";
  languageButton.setAttribute("aria-label", text.language);
  themeButton.setAttribute("aria-label", root.dataset.theme === "dark" ? text.light : text.dark);
  menuButton.setAttribute("aria-label", navigation.classList.contains("open") ? text.close : text.open);
  printButton.title = text.print;
}

languageButton.addEventListener("click", () => {
  root.lang = root.lang === "ar" ? "en" : "ar";
  root.dir = root.lang === "ar" ? "rtl" : "ltr";
  savePreference("lang", root.lang);
  message.textContent = "";
  updateLabels();
});

themeButton.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  savePreference("theme", root.dataset.theme);
  updateLabels();
});

// The small-screen menu is a disclosure, so it never traps keyboard focus.
function setMenu(open) {
  navigation.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? labels[root.lang].close : labels[root.lang].open);
  if (open) navigation.querySelector("a").focus({ preventScroll: true });
}

menuButton.addEventListener("click", () => setMenu(!navigation.classList.contains("open")));

document.addEventListener("click", (event) => {
  if (!menuButton.contains(event.target) && navigation.classList.contains("open")) {
    setMenu(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    setMenu(false);
    menuButton.focus();
  }
});

document.addEventListener("focusin", (event) => {
  if (!header.contains(event.target) && navigation.classList.contains("open")) setMenu(false);
});

matchMedia("(max-width: 57rem)").addEventListener("change", () => setMenu(false));

// Observe section boundaries instead of measuring the page on every scroll.
const links = [...navigation.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));
const footer = document.querySelector("footer");
let sectionObserver;

function highlight(id) {
  for (const link of links) {
    if (link.hash === "#" + id) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

function updateSection() {
  const marker = Math.round(window.innerHeight * 0.35);
  if (footer.getBoundingClientRect().top <= window.innerHeight) {
    // Two links can lead to the same scroll position on a tall screen.
    const target = sections.find(section => "#" + section.id === location.hash);
    const visible = target && target.getBoundingClientRect().top >= header.offsetHeight - 2;
    highlight(visible ? target.id : "contact");
    return;
  }

  const current = sections.filter(section => section.getBoundingClientRect().top <= marker);
  highlight(current.at(-1)?.id || "top");
}

function observeSections() {
  sectionObserver?.disconnect();
  const marker = Math.round(window.innerHeight * 0.35);
  const bottom = window.innerHeight - marker - 1;
  sectionObserver = new IntersectionObserver(updateSection, {
    rootMargin: `-${marker}px 0px -${bottom}px 0px`
  });
  sections.forEach(section => sectionObserver.observe(section));
  updateSection();
}

if ("IntersectionObserver" in window) {
  new IntersectionObserver(updateSection).observe(footer);
  window.addEventListener("hashchange", updateSection);
  window.addEventListener("resize", observeSections);
  observeSections();
}

// Read the address from the link so the clipboard cannot drift out of sync.
const email = document.querySelector('a[href^="mailto:"]');
let clearMessage;
let latestCopy = 0;

document.querySelector("#copy").addEventListener("click", async () => {
  const request = ++latestCopy;
  clearTimeout(clearMessage);
  try {
    await navigator.clipboard.writeText(email.textContent.trim());
    if (request !== latestCopy) return;
    message.textContent = labels[root.lang].copied;
    clearMessage = setTimeout(() => { message.textContent = ""; }, 3000);
  } catch {
    if (request !== latestCopy) return;
    const selection = window.getSelection();
    selection.selectAllChildren(email);
    message.textContent = labels[root.lang].manual;
  }
});

printButton.addEventListener("click", () => window.print());
document.querySelector("#year").textContent = new Date().getFullYear();
updateLabels();
root.classList.add("ready");

