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
const projectCategories = new Set(Array.from(filterButtons, (button) => button.dataset.filter).filter((category) => category !== "all"));
let revealObserver;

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

function updateProjectCounts(projects) {
  const counts = projects.reduce((total, project) => {
    total[project.category] = (total[project.category] || 0) + 1;
    return total;
  }, {});

  filterButtons.forEach((button) => {
    const filter = button.dataset.filter;
    const count = filter === "all" ? projects.length : counts[filter] || 0;
    button.querySelector("[data-filter-count]").textContent = String(count).padStart(2, "0");
    if (filter !== "all") {
      button.hidden = count === 0;
    }
  });

  document.querySelector("#project-total").textContent = String(projects.length).padStart(2, "0");
}

function validateProjects(projects) {
  if (!Array.isArray(projects)) {
    throw new Error("Le fichier des réalisations doit contenir une liste.");
  }

  return projects.map((project, index) => {
    const projectNumber = index + 1;
    if (!project || typeof project !== "object" || Array.isArray(project)) {
      throw new Error(`La réalisation n°${projectNumber} est invalide.`);
    }

    for (const field of ["title", "category", "type", "image", "alt", "description"]) {
      if (typeof project[field] !== "string" || !project[field].trim()) {
        throw new Error(`Le champ « ${field} » manque dans la réalisation n°${projectNumber}.`);
      }
    }
    if (!projectCategories.has(project.category)) {
      throw new Error(`La catégorie de la réalisation n°${projectNumber} n’est pas reconnue.`);
    }
    if (project.tags !== undefined && (!Array.isArray(project.tags) || !project.tags.every((tag) => typeof tag === "string"))) {
      throw new Error(`Les mots-clés de la réalisation n°${projectNumber} sont invalides.`);
    }

    const imageUrl = new URL(project.image, document.baseURI);
    const assetsUrl = new URL("assets/", document.baseURI);
    if (imageUrl.origin !== window.location.origin || !imageUrl.pathname.startsWith(assetsUrl.pathname)) {
      throw new Error(`L’image de la réalisation n°${projectNumber} doit se trouver dans le dossier assets.`);
    }

    return { ...project, tags: project.tags || [], image: imageUrl.href };
  });
}

function createProjectCard(project) {
  const card = document.createElement("article");
  card.className = "project-card reveal";
  card.dataset.category = project.category;

  const visual = document.createElement("button");
  visual.className = "project-visual project-image";
  visual.type = "button";
  visual.setAttribute("data-project-open", "");
  visual.setAttribute("aria-label", `Agrandir la réalisation « ${project.title} »`);

  const image = document.createElement("img");
  image.src = project.image;
  image.alt = project.alt;
  image.loading = "lazy";
  image.decoding = "async";
  visual.append(image);

  const openIcon = document.createElement("span");
  openIcon.className = "project-open-icon";
  openIcon.setAttribute("aria-hidden", "true");
  openIcon.textContent = "↗";
  visual.append(openIcon);

  const info = document.createElement("div");
  info.className = "project-info";
  const titleGroup = document.createElement("div");
  const type = document.createElement("span");
  type.className = "project-type mono-label";
  type.textContent = project.type;
  const title = document.createElement("h3");
  title.textContent = project.title;
  titleGroup.append(type, title);

  const description = document.createElement("p");
  description.textContent = project.description;
  info.append(titleGroup, description);
  card.append(visual, info);

  if (project.tags.length) {
    const tags = document.createElement("div");
    tags.className = "project-tags";
    project.tags.forEach((tag) => {
      const label = document.createElement("span");
      label.textContent = tag;
      tags.append(label);
    });
    card.append(tags);
  }

  return card;
}

async function loadProjects() {
  const response = await fetch("data/projects.json", { cache: "no-cache" });
  if (!response.ok) {
    throw new Error(`Impossible de charger les réalisations (HTTP ${response.status}).`);
  }

  const projects = validateProjects(await response.json());
  projectGrid.replaceChildren(...projects.map(createProjectCard));
  updateProjectCounts(projects);
  applyProjectFilter("all");
  projectGrid.querySelectorAll(".project-card").forEach((card) => {
    if (revealObserver) {
      revealObserver.observe(card);
    } else {
      card.classList.add("is-visible");
    }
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
  revealObserver = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
}

loadProjects().catch((error) => {
  console.error("Erreur lors du chargement des réalisations :", error);
  const message = document.createElement("p");
  message.className = "project-load-message";
  message.setAttribute("role", "alert");
  message.textContent = "Les réalisations n’ont pas pu être chargées. Merci de réessayer plus tard.";
  projectGrid.replaceChildren(message);
});

