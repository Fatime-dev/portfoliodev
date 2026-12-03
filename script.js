const themeButton = document.querySelector(".theme-toggle");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const filterButtons = document.querySelectorAll(".filter-button");
const projectGrid = document.querySelector(".project-grid");
const projectDialog = document.querySelector(".project-dialog");
const dialogImage = document.querySelector(".dialog-image");
const dialogCategory = document.querySelector(".dialog-category");
const dialogTitle = document.querySelector("#dialog-title");
const dialogDescription = document.querySelector(".dialog-description");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("portfolio-theme", theme);
  themeButton.setAttribute("aria-label", theme === "dark" ? "Activer le thème clair" : "Activer le thème sombre");
  document.querySelector('meta[name="theme-color"]').setAttribute("content", theme === "dark" ? "#151112" : "#f4eadf");
}

const savedTheme = localStorage.getItem("portfolio-theme");
setTheme(savedTheme === "light" ? "light" : "dark");

themeButton.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Ouvrir le menu" : "Fermer le menu");
  navigation.classList.toggle("is-open", !isOpen);
});

navigation.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Ouvrir le menu");
    navigation.classList.remove("is-open");
  });
});

const sectionLinks = document.querySelectorAll(".section-indicator a");
const sections = document.querySelectorAll("main section[id]");
const progressBar = document.querySelector(".scroll-progress");

function updateScrollState() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  progressBar.style.width = `${progress}%`;
  document.querySelector(".site-header").classList.toggle("is-scrolled", window.scrollY > 35);
}

window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("resize", updateScrollState);
updateScrollState();

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        sectionLinks.forEach((link) => {
          link.classList.toggle("active", link.dataset.section === entry.target.id);
        });
      }
    });
  }, { rootMargin: "-30% 0px -55% 0px" });

  sections.forEach((section) => sectionObserver.observe(section));
}

function applyProjectFilter(filter) {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  projectGrid.querySelectorAll(".project-card").forEach((card) => {
    const isVisible = filter === "all" || card.dataset.category === filter;
    card.classList.toggle("is-hidden", !isVisible);
  });
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => applyProjectFilter(button.dataset.filter));
});

projectGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-project-open]");
  if (!button) {
    return;
  }

  const card = button.closest(".project-card");
  const image = button.querySelector("img");
  dialogImage.src = image.src;
  dialogImage.alt = image.alt;
  dialogCategory.textContent = card.querySelector(".project-type").textContent;
  dialogTitle.textContent = card.querySelector("h3").textContent;
  dialogDescription.textContent = card.querySelector(".project-info p").textContent;
  projectDialog.showModal();
});

document.querySelector(".dialog-close").addEventListener("click", () => {
  projectDialog.close();
});

projectDialog.addEventListener("click", (event) => {
  if (event.target === projectDialog) {
    projectDialog.close();
  }
});

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

