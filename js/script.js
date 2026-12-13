const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");
const PENDING_HASH_KEY = "pendingHashTargetV2";

if (hamburger) {
  hamburger.addEventListener("click", () => {
    setMenuOpen(!hamburger.classList.contains("active"));
  });
}

function setMenuOpen(open) {
  if (hamburger && navMenu) {
    hamburger.classList.toggle("active", open);
    navMenu.classList.toggle("active", open);
    hamburger.setAttribute("aria-expanded", String(open));
  }
}

const navLink = document.querySelectorAll(".nav-link");

navLink.forEach((n) => n.addEventListener("click", closeMenu));

function closeMenu() {
  setMenuOpen(false);
}

function normalizePath(pathname) {
  return pathname.replace(/\/index\.html$/i, "/");
}

function setPendingHashTarget(path, hash) {
  try {
    const payload = {
      path,
      hash,
      expiresAt: Date.now() + 20000,
    };
    window.sessionStorage.setItem(PENDING_HASH_KEY, JSON.stringify(payload));
  } catch {
    // no-op if sessionStorage is unavailable
  }
}

function consumePendingHashTarget() {
  try {
    const raw = window.sessionStorage.getItem(PENDING_HASH_KEY);
    if (!raw) return null;

    window.sessionStorage.removeItem(PENDING_HASH_KEY);
    const parsed = JSON.parse(raw);
    if (!parsed || Date.now() > parsed.expiresAt) return null;
    return parsed;
  } catch {
    return null;
  }
}

function scrollToHash(hash) {
  if (!hash) return;

  const id = decodeURIComponent(hash.replace(/^#/, ""));
  const target = document.getElementById(id);
  if (!target) return;

  const header = document.querySelector(".header");
  const headerOffset = header ? header.offsetHeight : 0;
  const targetTop = target.getBoundingClientRect().top + window.scrollY;

  window.scrollTo({
    top: Math.max(0, targetTop - headerOffset - 8),
    behavior: "auto",
  });
}

function navigateToHref(href) {
  const targetUrl = new URL(href, window.location.href);
  const currentPath = normalizePath(window.location.pathname);
  const targetPath = normalizePath(targetUrl.pathname);

  // Cross-page hash navigation: navigate first, scroll only after target page fully loads.
  if (targetPath !== currentPath && targetUrl.hash) {
    setPendingHashTarget(targetPath, targetUrl.hash);
    const destination = `${targetUrl.origin}${targetPath}${targetUrl.search}`;
    window.location.assign(destination);
    return;
  }

  if (currentPath === targetPath && targetUrl.hash) {
    if (window.location.hash !== targetUrl.hash) {
      window.location.hash = targetUrl.hash;
    } else {
      scrollToCurrentHash();
    }
    return;
  }

  window.location.assign(targetUrl.toString());
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link) return;

  const href = link.getAttribute("href") || "";
  const pathname = window.location.pathname;
  const isIndexPage = pathname === "/" || /\/index\.html$/i.test(pathname);

  const pointsToIndexHash =
    (!isIndexPage && href.startsWith("/#")) ||
    href.startsWith("../index.html#") ||
    href.startsWith("index.html#") ||
    href.startsWith("/index.html#");

  if (!pointsToIndexHash) return;

  const targetUrl = new URL(href, window.location.href);
  const samePageTarget =
    normalizePath(targetUrl.pathname) ===
      normalizePath(window.location.pathname) && !!targetUrl.hash;

  if (samePageTarget) return;

  event.preventDefault();
  navigateToHref(href);
});

function scrollToCurrentHash() {
  scrollToHash(window.location.hash);
}

// Sobald jemand selbst scrollt oder tippt, wird nicht mehr nachkorrigiert
let userInteracted = false;
["touchstart", "wheel", "keydown", "mousedown"].forEach((type) => {
  window.addEventListener(type, () => (userInteracted = true), {
    passive: true,
  });
});

function applyInitialHashNavigation() {
  const pending = consumePendingHashTarget();
  const currentPath = normalizePath(window.location.pathname);

  if (pending && pending.path === currentPath && pending.hash) {
    const newUrl = `${window.location.pathname}${window.location.search}${pending.hash}`;
    window.history.replaceState(null, "", newUrl);
    scrollToHash(pending.hash);
    return;
  }

  if (window.location.hash) {
    scrollToCurrentHash();
  }
}

// ===== KARTE =====
// Google Maps wird erst nach einem Klick geladen (Datenschutz).
document.querySelectorAll(".map-consent").forEach((box) => {
  box.querySelector(".map-button").addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = box.dataset.mapSrc;
    iframe.title = "Standort von Chäli Ofendesign auf Google Maps";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    box.replaceWith(iframe);
    iframe.focus();
  });
});

// ===== LOADING BAR =====
window.addEventListener("load", () => {
  const loadingBar = document.getElementById("loadingBar");
  if (loadingBar) {
    loadingBar.style.width = "100%";
    loadingBar.style.transition = "width 0.25s ease, opacity 0.2s ease";
    requestAnimationFrame(() => {
      loadingBar.style.opacity = "0";
    });
    setTimeout(() => {
      loadingBar.remove();
    }, 220);
  }
});

// ===== LIGHTBOX GALERIE =====
let currentImageIndex = 0;
let galleryImages = []; // Bilder der gerade geöffneten Galerie
let lastFocusedElement = null;

const lightboxModal = document.getElementById("lightboxModal");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.querySelector(".lightbox-close");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

// Alle Gallery Images klickbar machen
function initGallery() {
  document.querySelectorAll(".gallery-image").forEach((img) => {
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.addEventListener("click", () => openLightbox(img));
    img.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(img);
      }
    });
  });
}

function showImage(index) {
  currentImageIndex = (index + galleryImages.length) % galleryImages.length;
  const img = galleryImages[currentImageIndex];
  lightboxImage.src = img.dataset.full || img.src;
  lightboxImage.alt = img.alt;
  lightboxCaption.textContent = img.dataset.caption || "";
}

// Geblättert wird nur innerhalb des Abschnitts, zu dem das Bild gehört
function openLightbox(img) {
  lastFocusedElement = document.activeElement;
  galleryImages = Array.from(
    img.closest("section").querySelectorAll(".gallery-image"),
  );
  lightboxModal.classList.add("active");
  showImage(galleryImages.indexOf(img));
  document.body.style.overflow = "hidden";
  lightboxClose.focus({ focusVisible: false });
}

function closeLightbox() {
  lightboxModal.classList.remove("active");
  document.body.style.overflow = "";
  if (lastFocusedElement) lastFocusedElement.focus({ preventScroll: true });
}

function showPrevImage() {
  showImage(currentImageIndex - 1);
}

function showNextImage() {
  showImage(currentImageIndex + 1);
}

// Tab-Taste bleibt innerhalb der geöffneten Lightbox
function keepFocusInLightbox(event) {
  const buttons = Array.from(lightboxModal.querySelectorAll("button"));
  const current = buttons.indexOf(document.activeElement);
  const step = event.shiftKey ? -1 : 1;
  event.preventDefault();
  buttons[(current + step + buttons.length) % buttons.length].focus();
}

// Lightbox Event Listeners
if (lightboxClose) {
  lightboxClose.addEventListener("click", closeLightbox);
}

if (lightboxPrev) {
  lightboxPrev.addEventListener("click", showPrevImage);
}

if (lightboxNext) {
  lightboxNext.addEventListener("click", showNextImage);
}

// Lightbox Modal schließen beim Click außerhalb
if (lightboxModal) {
  lightboxModal.addEventListener("click", (e) => {
    if (e.target === lightboxModal) {
      closeLightbox();
    }
  });
}

// Keyboard Navigation für Lightbox
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && hamburger?.classList.contains("active")) {
    closeMenu();
    hamburger.focus();
  }

  if (lightboxModal?.classList.contains("active")) {
    if (e.key === "Tab") keepFocusInLightbox(e);
    if (e.key === "ArrowLeft") showPrevImage();
    if (e.key === "ArrowRight") showNextImage();
    if (e.key === "Escape") closeLightbox();
  }
});

// Gallery initialisieren wenn DOM bereit ist
document.addEventListener("DOMContentLoaded", () => {
  initGallery();
  applyInitialHashNavigation();
});

window.addEventListener("load", () => {
  if (window.location.hash && !userInteracted) {
    scrollToCurrentHash();
  }
});

window.addEventListener("hashchange", () => {
  scrollToCurrentHash();
});

// ===== SCROLL ANIMATIONEN =====

const disableScrollReveal =
  document.body.classList.contains("no-scroll-reveal") ||
  window.matchMedia("(hover: none), (pointer: coarse)").matches;

if (!disableScrollReveal) {
  // Intersection Observer für Scroll-basierte Animationen
  const observerOptions = {
    threshold: 0.02,
    rootMargin: "0px 0px -40px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.animation = getAnimationForElement(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Funktion um passende Animation für Element zu wählen
  function getAnimationForElement(element) {
    if (element.classList.contains("product-card")) {
      return "slideUpFade 0.45s ease-out forwards";
    } else if (element.classList.contains("überMich-section")) {
      return "slideInLeft 0.45s ease-out forwards";
    } else if (element.classList.contains("contact-section")) {
      return "slideInRight 0.45s ease-out forwards";
    }
    return "slideUpFade 0.45s ease-out forwards";
  }

  // Beobachte alle Sektionen
  const sections = document.querySelectorAll("section");
  sections.forEach((section) => {
    observer.observe(section);
  });

  // Beobachte alle Produkt-Karten
  const productCards = document.querySelectorAll(".products");
  productCards.forEach((card) => {
    card.classList.add("product-card");
    card.style.opacity = "0";
    observer.observe(card);
  });
}
