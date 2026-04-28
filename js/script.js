const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");

if (hamburger) {
  hamburger.addEventListener("click", mobileMenu);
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
document.addEventListener("DOMContentLoaded", initGallery);

// ===== SCROLL ANIMATIONEN =====

const disableScrollReveal = document.body.classList.contains("no-scroll-reveal");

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
