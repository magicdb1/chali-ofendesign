const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");
const PENDING_HASH_KEY = "pendingHashTargetV2";

if (hamburger) {
  if (window.PointerEvent) {
    hamburger.addEventListener("pointerup", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }
      event.preventDefault();
      mobileMenu();
    });
  } else {
    hamburger.addEventListener("click", mobileMenu);
  }
}

function mobileMenu() {
  if (hamburger && navMenu) {
    hamburger.classList.toggle("active");
    navMenu.classList.toggle("active");
  }
}

const navLink = document.querySelectorAll(".nav-link");

navLink.forEach((n) => n.addEventListener("click", closeMenu));

function closeMenu() {
  if (hamburger && navMenu) {
    hamburger.classList.remove("active");
    navMenu.classList.remove("active");
  }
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

// Ensure cross-page hash links (e.g. ../index.html#contact-section) always navigate reliably on mobile.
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
    normalizePath(targetUrl.pathname) === normalizePath(window.location.pathname) &&
    !!targetUrl.hash;

  if (samePageTarget) return;

  event.preventDefault();
  navigateToHref(href);
});

function scrollToCurrentHash() {
  scrollToHash(window.location.hash);
}

function applyInitialHashNavigation() {
  const pending = consumePendingHashTarget();
  const currentPath = normalizePath(window.location.pathname);

  if (pending && pending.path === currentPath && pending.hash) {
    const newUrl = `${window.location.pathname}${window.location.search}${pending.hash}`;
    window.history.replaceState(null, "", newUrl);
    scrollToHash(pending.hash);
    window.setTimeout(() => scrollToHash(pending.hash), 450);
    return;
  }

  if (window.location.hash) {
    scrollToCurrentHash();
    window.setTimeout(scrollToCurrentHash, 450);
  }
}

function browserSupportsWebP() {
  const canvas = document.createElement("canvas");
  if (!canvas.getContext) return false;
  return canvas.toDataURL("image/webp").indexOf("data:image/webp") === 0;
}

function toWebpPath(src) {
  if (!src) return null;
  if (!/\.(jpe?g|png)(\?.*)?$/i.test(src)) return null;
  return src.replace(/\.(jpe?g|png)(\?.*)?$/i, ".webp$2");
}

function upgradeImagesToWebP() {
  if (!browserSupportsWebP()) return;

  const allImages = document.querySelectorAll("img:not(#lightboxImage)");

  allImages.forEach((img) => {
    const originalSrc = img.getAttribute("src");
    const webpSrc = toWebpPath(originalSrc);

    if (!originalSrc || !webpSrc || webpSrc === originalSrc) {
      return;
    }

    const probe = new Image();
    probe.onload = () => {
      img.setAttribute("src", webpSrc);
    };
    probe.src = webpSrc;
  });
}

function optimizeImageLoading() {
  const allImages = document.querySelectorAll("img");
  const currentPath = window.location.pathname;
  const isHomePage = currentPath === "/" || /\/index\.html$/i.test(currentPath);

  allImages.forEach((img, index) => {
    if (!img.hasAttribute("decoding")) {
      img.decoding = "async";
    }

    if (!isHomePage && !img.hasAttribute("loading") && index > 0) {
      img.loading = "lazy";
    }
  });

  const logoImage = document.querySelector(".nav-logo-img");
  if (logoImage) {
    logoImage.loading = "eager";
    logoImage.fetchPriority = "high";
  }

  const mainVisual = document.querySelector(
    ".home-image, .speicheröfen-kachelöfen-section img, .cheminée-section img, .kleinspeicherofen-section img, .backofen-feuerstelle-section img, .kochherd-speicherherd-section img",
  );

  if (mainVisual) {
    mainVisual.loading = "eager";
    mainVisual.fetchPriority = "high";
    mainVisual.decoding = "async";
  }
}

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
let galleryImages = [];

const lightboxModal = document.getElementById("lightboxModal");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxClose = document.querySelector(".lightbox-close");
const lightboxPrev = document.getElementById("lightboxPrev");
const lightboxNext = document.getElementById("lightboxNext");

// Alle Gallery Images sammeln
function initGallery() {
  galleryImages = Array.from(document.querySelectorAll(".gallery-image"));

  galleryImages.forEach((img, index) => {
    img.addEventListener("click", () => openLightbox(index));
  });
}

function openLightbox(index) {
  currentImageIndex = index;
  lightboxImage.src = galleryImages[index].src;
  lightboxImage.alt = galleryImages[index].alt;
  lightboxModal.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightboxModal.classList.remove("active");
  document.body.style.overflow = "auto";
}

function showPrevImage() {
  currentImageIndex =
    (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
  lightboxImage.src = galleryImages[currentImageIndex].src;
  lightboxImage.alt = galleryImages[currentImageIndex].alt;
}

function showNextImage() {
  currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
  lightboxImage.src = galleryImages[currentImageIndex].src;
  lightboxImage.alt = galleryImages[currentImageIndex].alt;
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
  if (lightboxModal.classList.contains("active")) {
    if (e.key === "ArrowLeft") showPrevImage();
    if (e.key === "ArrowRight") showNextImage();
    if (e.key === "Escape") closeLightbox();
  }
});

// Gallery initialisieren wenn DOM bereit ist
document.addEventListener("DOMContentLoaded", () => {
  upgradeImagesToWebP();
  optimizeImageLoading();
  initGallery();
});

window.addEventListener("load", () => {
  applyInitialHashNavigation();
  if (window.location.hash) {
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
