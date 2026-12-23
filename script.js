const menuButton = document.querySelector(".menu-button");
const primaryNavigation = document.querySelector(".primary-nav");
const navigationLinks = document.querySelectorAll('.primary-nav a[href^="#"]');

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  primaryNavigation.classList.remove("is-open");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  primaryNavigation.classList.toggle("is-open", !isOpen);
});

navigationLinks.forEach((link) => link.addEventListener("click", closeMenu));

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeMenu();
  closePublicationZoom();
});

const observedSections = document.querySelectorAll("#about, #news, #projects, #publications, #experience");

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navigationLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-25% 0px -65% 0px" },
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}

document.querySelector("#current-year").textContent = new Date().getFullYear();

const publicationZoom = document.querySelector(".publication-zoom");
const publicationZoomCaption = publicationZoom.querySelector("figcaption");
const publicationZoomImage = new Image();
publicationZoomImage.alt = "";
publicationZoomImage.decoding = "async";
publicationZoomCaption.before(publicationZoomImage);

let zoomedThumbnail = null;
let zoomDismissTimer;
let zoomPositionFrame = 0;

function closePublicationZoom() {
  window.clearTimeout(zoomDismissTimer);
  publicationZoom.hidden = true;
  zoomedThumbnail = null;
}

function positionPublicationZoom() {
  if (!zoomedThumbnail || !publicationZoomImage.complete ||
      !publicationZoomImage.naturalWidth || publicationZoomImage.currentSrc !== zoomedThumbnail.href) return;

  const { clientWidth, clientHeight } = document.documentElement;
  const thumbnail = zoomedThumbnail.getBoundingClientRect();
  if (thumbnail.bottom <= 0 || thumbnail.top >= clientHeight) {
    closePublicationZoom();
    return;
  }

  const inset = 4;
  const leftRoom = thumbnail.left - inset;
  const rightRoom = clientWidth - thumbnail.right - inset;
  const aboveRoom = thumbnail.top - inset;
  const belowRoom = clientHeight - thumbnail.bottom - inset;
  const maxWidth = Math.min(776, clientWidth - inset * 2);
  const sideRoom = Math.max(leftRoom, rightRoom);
  const beside = sideRoom >= Math.min(420, maxWidth);
  const width = beside ? Math.min(maxWidth, sideRoom) : maxWidth;
  const maxHeight = Math.min(536, beside ? clientHeight - inset * 2 : Math.max(aboveRoom, belowRoom));
  if (width < 160 || maxHeight < 130) {
    publicationZoom.hidden = true;
    return;
  }

  publicationZoom.style.width = `${width}px`;
  publicationZoom.style.maxHeight = `${maxHeight}px`;
  publicationZoom.hidden = false;
  const { height } = publicationZoom.getBoundingClientRect();

  const x = beside
    ? (rightRoom >= leftRoom ? thumbnail.right : thumbnail.left - width)
    : (clientWidth - width) / 2;
  const y = beside
    ? Math.max(inset, Math.min(thumbnail.top + (thumbnail.height - height) / 2, clientHeight - height - inset))
    : (belowRoom >= aboveRoom ? thumbnail.bottom : thumbnail.top - height);

  publicationZoom.style.left = `${x}px`;
  publicationZoom.style.top = `${y}px`;
}

function showPublicationZoom(thumbnail) {
  window.clearTimeout(zoomDismissTimer);
  if (zoomedThumbnail === thumbnail) return;

  zoomedThumbnail = thumbnail;
  publicationZoom.hidden = true;
  publicationZoomCaption.textContent = thumbnail.querySelector("img").alt;
  if (publicationZoomImage.src !== thumbnail.href) {
    publicationZoomImage.src = thumbnail.href;
  }
  positionPublicationZoom();
}

function schedulePublicationZoomDismissal() {
  window.clearTimeout(zoomDismissTimer);
  zoomDismissTimer = window.setTimeout(() => {
    if (zoomedThumbnail && !zoomedThumbnail.matches(":hover, :focus-visible") &&
        !publicationZoom.matches(":hover")) {
      closePublicationZoom();
    }
  }, 150);
}

function schedulePublicationZoomPosition() {
  if (!zoomedThumbnail || zoomPositionFrame) return;
  zoomPositionFrame = window.requestAnimationFrame(() => {
    zoomPositionFrame = 0;
    positionPublicationZoom();
  });
}

publicationZoomImage.addEventListener("load", positionPublicationZoom);
publicationZoomImage.addEventListener("error", () => {
  console.error("Could not load publication preview:", publicationZoomImage.src);
  closePublicationZoom();
  publicationZoomImage.removeAttribute("src");
});
publicationZoom.addEventListener("pointerenter", () => window.clearTimeout(zoomDismissTimer));
publicationZoom.addEventListener("pointerleave", schedulePublicationZoomDismissal);
window.addEventListener("resize", schedulePublicationZoomPosition);
window.addEventListener("scroll", schedulePublicationZoomPosition, { passive: true });

document.querySelectorAll(".publication-thumbnail").forEach((thumbnail) => {
  thumbnail.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") showPublicationZoom(thumbnail);
  });
  thumbnail.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && zoomedThumbnail === thumbnail) schedulePublicationZoomDismissal();
  });
  thumbnail.addEventListener("focus", () => {
    if (thumbnail.matches(":focus-visible")) showPublicationZoom(thumbnail);
  });
  thumbnail.addEventListener("blur", () => {
    if (zoomedThumbnail === thumbnail) schedulePublicationZoomDismissal();
  });
});
