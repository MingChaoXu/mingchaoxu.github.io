const yearElement = document.getElementById("current-year");
if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

const sectionIds = ["about", "news", "projects", "publications", "experience", "contact"];
const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
const navLinks = [...document.querySelectorAll(".rail-nav-link, .mobile-nav-link")];
let activeSectionId = "about";

function setActiveSection(id) {
  if (!id || id === activeSectionId) return;
  activeSectionId = id;
  navLinks.forEach((link) => {
    const isMatch = link.getAttribute("data-section") === id;
    link.classList.toggle("is-active", isMatch);
    if (isMatch) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

if ("IntersectionObserver" in window && sections.length) {
  const visibleMap = Object.fromEntries(sections.map((section) => [section.id, 0]));
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        visibleMap[entry.target.id] = entry.isIntersecting ? entry.intersectionRatio : 0;
      });
      const scrollY = window.scrollY;
      if (scrollY < 40) {
        setActiveSection("about");
        return;
      }
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 28) {
        setActiveSection("contact");
        return;
      }
      let bestId = null;
      let bestRatio = 0;
      sectionIds.forEach((id) => {
        if (visibleMap[id] > bestRatio) {
          bestRatio = visibleMap[id];
          bestId = id;
        }
      });
      if (bestId) setActiveSection(bestId);
    },
    {
      rootMargin: "-14% 0px -52% 0px",
      threshold: [0, 0.1, 0.25, 0.5, 0.75],
    },
  );

  sections.forEach((section) => sectionObserver.observe(section));

  window.addEventListener(
    "scroll",
    () => {
      const scrollY = window.scrollY;
      if (scrollY < 40) {
        setActiveSection("about");
      } else if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 28) {
        setActiveSection("contact");
      }
    },
    { passive: true },
  );
}

const menuToggle = document.getElementById("mobile-menu-toggle");
const mobileDrawer = document.getElementById("mobile-nav-drawer");

function setMenuOpen(open, restoreFocus) {
  if (!menuToggle || !mobileDrawer) return;
  menuToggle.setAttribute("aria-expanded", String(open));
  mobileDrawer.hidden = !open;
  if (!open && restoreFocus) {
    menuToggle.focus();
  }
}

if (menuToggle && mobileDrawer) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen, false);
  });

  mobileDrawer.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      setMenuOpen(false, false);
    }
  });

  document.addEventListener("click", (event) => {
    if (menuToggle.getAttribute("aria-expanded") === "true" && !event.target.closest(".mobile-header")) {
      setMenuOpen(false, false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      event.preventDefault();
      setMenuOpen(false, true);
    }
  });

  const desktopMedia = window.matchMedia("(min-width: 960px)");
  desktopMedia.addEventListener("change", (event) => {
    if (event.matches && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false, false);
    }
  });
}

const previewEl = document.getElementById("figure-preview");
const previewImg = document.getElementById("figure-preview-img");
const previewTag = document.getElementById("figure-preview-tag");
const previewCaption = document.getElementById("figure-preview-caption");
const triggers = [...document.querySelectorAll(".pub-figure-trigger")];
const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
let activeTrigger = null;
let lastTouchTime = 0;
let positionFrame = 0;

function hidePreview() {
  if (!previewEl) return;
  activeTrigger = null;
  previewEl.classList.remove("is-visible");
  previewEl.hidden = true;
  previewEl.setAttribute("aria-hidden", "true");
}

function canShowPreview() {
  if (!previewEl || !previewImg) return false;
  if (!finePointerQuery.matches) return false;
  if (Date.now() - lastTouchTime < 800) return false;
  return true;
}

function positionPreview(trigger) {
  if (!previewEl || !trigger) return;
  const margin = 16;
  const gap = 18;
  const vw = document.documentElement.clientWidth;
  const vh = document.documentElement.clientHeight;
  const rect = trigger.getBoundingClientRect();
  const box = previewEl.getBoundingClientRect();
  const width = box.width || Math.min(720, vw - margin * 2);
  const height = box.height || 360;

  let left = rect.right + gap;
  let top = rect.top + (rect.height - height) / 2;

  if (left + width + margin > vw) {
    const leftSide = rect.left - gap - width;
    if (leftSide >= margin) {
      left = leftSide;
    } else {
      left = Math.max(margin, Math.min(vw - width - margin, rect.left + (rect.width - width) / 2));
      top = rect.top - gap - height >= margin ? rect.top - gap - height : Math.min(vh - height - margin, rect.bottom + gap);
    }
  }

  top = Math.max(margin, Math.min(top, vh - height - margin));
  left = Math.max(margin, Math.min(left, vw - width - margin));

  previewEl.style.left = `${Math.round(left)}px`;
  previewEl.style.top = `${Math.round(top)}px`;
}

function showPreview(trigger) {
  if (!canShowPreview()) return;
  const imgEl = trigger.querySelector("img");
  if (!imgEl) return;
  const fullHref = trigger.href;

  activeTrigger = trigger;
  previewTag.textContent = trigger.getAttribute("data-preview-label") || "FIGURE PREVIEW";
  previewCaption.textContent = imgEl.getAttribute("alt") || "";

  if (previewImg.src !== fullHref) {
    previewImg.alt = imgEl.getAttribute("alt") || "";
    previewImg.src = fullHref;
  }

  previewEl.hidden = false;
  previewEl.setAttribute("aria-hidden", "false");
  positionPreview(trigger);
  window.requestAnimationFrame(() => {
    if (activeTrigger !== trigger) return;
    positionPreview(trigger);
    previewEl.classList.add("is-visible");
  });
}

function schedulePreviewPosition() {
  if (!activeTrigger || !previewEl || previewEl.hidden || positionFrame) return;
  positionFrame = window.requestAnimationFrame(() => {
    positionFrame = 0;
    if (!activeTrigger || previewEl.hidden) return;
    const rect = activeTrigger.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= document.documentElement.clientHeight) {
      hidePreview();
      return;
    }
    positionPreview(activeTrigger);
  });
}

document.addEventListener(
  "touchstart",
  () => {
    lastTouchTime = Date.now();
    hidePreview();
  },
  { passive: true },
);

if (previewImg) {
  previewImg.addEventListener("load", () => {
    if (activeTrigger && !previewEl.hidden) {
      positionPreview(activeTrigger);
    }
  });
  previewImg.addEventListener("error", () => {
    hidePreview();
    previewImg.removeAttribute("src");
  });
}

triggers.forEach((trigger) => {
  trigger.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") showPreview(trigger);
  });
  trigger.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && activeTrigger === trigger) hidePreview();
  });
  trigger.addEventListener("focus", () => {
    if (trigger.matches(":focus-visible")) showPreview(trigger);
  });
  trigger.addEventListener("blur", () => {
    if (activeTrigger === trigger) hidePreview();
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && previewEl && !previewEl.hidden) {
    hidePreview();
  }
});

window.addEventListener("scroll", schedulePreviewPosition, { passive: true });
window.addEventListener("resize", schedulePreviewPosition);
