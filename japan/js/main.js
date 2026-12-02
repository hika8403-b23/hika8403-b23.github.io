(() => {
  "use strict";

  if (typeof SITE_CONFIG === "undefined" || typeof SPOTS_DATA === "undefined") {
    throw new Error("js/site-data.js must load before js/main.js.");
  }

  const FALLBACK_IMAGE = "https://placehold.co/1200x800/2B3A42/FAF8F5?text=Image+Unavailable";
  const REQUIRED_SPOT_COUNT = 3;

  function getRequiredElement(selector) {
    const element = document.querySelector(selector);
    if (!element) {
      throw new Error(`Required page element not found: ${selector}`);
    }
    return element;
  }

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) {
      element.className = className;
    }
    if (text !== undefined) {
      element.textContent = text;
    }
    return element;
  }

  function installImageFallback(image) {
    image.addEventListener("error", () => {
      if (image.dataset.fallbackAttempted === "true") {
        image.classList.add("image-load-failed");
        console.error(`Placeholder image could not be loaded: ${image.src}`);
        return;
      }

      image.dataset.fallbackAttempted = "true";
      image.src = FALLBACK_IMAGE;
    });
  }

  function createImage(imageData, className, width, height, loading) {
    const image = createElement("img", className);
    image.alt = imageData.alt;
    image.width = width;
    image.height = height;
    image.loading = loading || "lazy";
    image.decoding = "async";
    installImageFallback(image);
    image.src = imageData.src;
    return image;
  }

  function setSiteConfig() {
    const headerTitle = getRequiredElement("#site-title-header");
    const heroTitle = getRequiredElement("#hero-title");
    const tagline = getRequiredElement("#hero-tagline");
    const lead = getRequiredElement("#hero-lead");
    const mainVisual = getRequiredElement("#main-visual-image");
    const footerTitle = getRequiredElement("#site-title-footer");
    const footerNote = getRequiredElement("#footer-note");

    document.title = SITE_CONFIG.siteTitle;
    headerTitle.textContent = SITE_CONFIG.siteTitle;
    heroTitle.textContent = SITE_CONFIG.siteTitle;
    tagline.textContent = SITE_CONFIG.tagline;
    lead.textContent = SITE_CONFIG.lead;
    footerTitle.textContent = SITE_CONFIG.siteTitle;
    footerNote.textContent = SITE_CONFIG.footerNote;

    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.content = SITE_CONFIG.lead;
    }

    installImageFallback(mainVisual);
    mainVisual.src = SITE_CONFIG.mainVisual.src;
    mainVisual.alt = SITE_CONFIG.mainVisual.alt;
  }

  function validateSpotData() {
    if (!Array.isArray(SPOTS_DATA) || SPOTS_DATA.length !== REQUIRED_SPOT_COUNT) {
      throw new Error(`Expected exactly ${REQUIRED_SPOT_COUNT} spots in SPOTS_DATA.`);
    }

    const seenIds = new Set();
    SPOTS_DATA.forEach((spot, index) => {
      if (!spot || !/^[a-z0-9][a-z0-9-]*$/.test(spot.id || "")) {
        throw new Error(`Spot at index ${index} has an invalid id.`);
      }
      if (seenIds.has(spot.id)) {
        throw new Error(`Duplicate spot id: ${spot.id}`);
      }
      seenIds.add(spot.id);

      if (!spot.name || !spot.area || !spot.selectedReason || !spot.shortSummary || !spot.mainImage || !spot.intro) {
        throw new Error(`Spot "${spot.id}" is missing required content.`);
      }
      if (!Array.isArray(spot.chapters) || spot.chapters.length === 0) {
        throw new Error(`Spot "${spot.id}" must have at least one chapter.`);
      }
      if (!Array.isArray(spot.gallery) || spot.gallery.length === 0) {
        throw new Error(`Spot "${spot.id}" must have at least one gallery image.`);
      }
      if (!spot.access || !spot.access.address || !spot.access.nearestStation || !spot.access.notes) {
        throw new Error(`Spot "${spot.id}" is missing access information.`);
      }
    });
  }

  function createSpotNavigation(spot) {
    const link = createElement(
      "a",
      "transition-colors hover:text-deepred",
      spot.name
    );
    link.href = `#spot-${spot.id}`;
    link.dataset.spotLink = spot.id;
    return link;
  }

  function createSpotCard(spot) {
    const card = createElement(
      "a",
      "group flex min-w-0 flex-col overflow-hidden rounded-sm border border-ink/10 bg-paper transition hover:-translate-y-1 hover:border-deepred/50 hover:bg-white"
    );
    card.href = `#spot-${spot.id}`;
    card.dataset.spotLink = spot.id;

    const thumbnail = spot.gallery[0] || spot.mainImage;
    card.append(
      createImage(
        thumbnail,
        "aspect-[3/2] w-full object-cover",
        900,
        600
      )
    );

    const content = createElement("div", "flex flex-1 flex-col items-start gap-3 p-6");
    content.append(
      createElement("span", "text-xs tracking-widest text-ink/60", spot.area),
      createElement("span", "font-serif text-2xl group-hover:text-deepred", spot.name),
      createElement("span", "text-sm font-medium leading-7 text-indigoiron", spot.selectedReason),
      createElement("span", "text-sm leading-7 text-ink/70", spot.shortSummary)
    );
    card.append(content);
    return card;
  }

  function createChapter(chapter, index) {
    const section = createElement(
      "section",
      "chapter-block gsap-reveal rounded-sm border border-ink/10 bg-white/70 p-6 sm:p-8"
    );
    section.append(
      createElement("p", "mb-3 text-xs tracking-[0.2em] text-deepred", `STORY ${String(index + 1).padStart(2, "0")}`),
      createElement("h3", "mb-4 font-heading text-xl leading-relaxed sm:text-2xl", chapter.heading),
      createElement("p", "article-copy text-sm leading-8 text-ink/80 sm:text-base", chapter.body)
    );
    return section;
  }

  function createGalleryCard(imageData, spotName) {
    const figure = createElement(
      "figure",
      "gallery-card gsap-reveal min-w-0 overflow-hidden rounded-sm bg-indigoiron/5"
    );
    figure.append(
      createImage(imageData, "aspect-[4/3] w-full object-cover", 900, 675),
      createElement("figcaption", "px-4 py-3 text-sm leading-6 text-ink/70", imageData.caption || `${spotName}の風景`)
    );
    return figure;
  }

  function appendAccessItem(list, label, value) {
    const wrapper = createElement("div", "grid gap-1 border-b border-ink/10 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4");
    wrapper.append(
      createElement("dt", "text-sm font-medium text-indigoiron", label),
      createElement("dd", "min-w-0 text-sm leading-7 text-ink/75", value)
    );
    list.append(wrapper);
  }

  function createMapFrame(spot) {
    const mapUrl = spot.access.mapEmbedUrl;
    if (!mapUrl) {
      return null;
    }
    if (!/^https:\/\/www\.google\.com\/maps(?:[/?#]|$)/.test(mapUrl)) {
      throw new Error(`Spot "${spot.id}" has an invalid Google Maps embed URL.`);
    }

    const frame = createElement("iframe", "aspect-[16/9] w-full rounded-sm border-0 bg-indigoiron/5");
    frame.src = mapUrl;
    frame.title = `${spot.name}の地図`;
    frame.loading = "lazy";
    frame.referrerPolicy = "no-referrer-when-downgrade";
    frame.allowFullscreen = true;
    return frame;
  }

  function createSpotArticle(spot) {
    const article = createElement("article", "spot-article scroll-mt-8");
    article.id = `spot-${spot.id}`;

    const heading = createElement("header", "spot-heading gsap-reveal mb-8 border-b border-ink/10 pb-6 sm:mb-10");
    heading.append(
      createElement("p", "mb-3 text-xs tracking-[0.25em] text-deepred", spot.area),
      createElement("h2", "font-heading text-3xl font-medium leading-tight sm:text-4xl", spot.name),
      createElement("p", "mt-4 max-w-3xl text-base font-medium leading-8 text-indigoiron sm:text-lg", spot.selectedReason)
    );
    article.append(heading);

    const introduction = createElement("div", "grid items-start gap-6 lg:grid-cols-2 lg:gap-10");
    const mainFigure = createElement("figure", "overflow-hidden rounded-sm bg-indigoiron/5");
    mainFigure.append(
      createImage(spot.mainImage, "aspect-[3/2] w-full object-cover", 1200, 800),
      createElement("figcaption", "px-4 py-3 text-sm leading-6 text-ink/70", spot.mainImage.caption || `${spot.name}の風景`)
    );

    const introText = createElement("div", "article-copy max-w-none self-center text-sm leading-8 text-ink/80 sm:text-base");
    introText.append(createElement("p", "m-0", spot.intro));
    introduction.append(mainFigure, introText);
    article.append(introduction);

    const chapters = createElement("div", "mt-10 space-y-5 sm:mt-14");
    spot.chapters.forEach((chapter, index) => {
      chapters.append(createChapter(chapter, index));
    });
    article.append(chapters);

    const gallerySection = createElement("section", "mt-10 sm:mt-14");
    gallerySection.append(
      createElement("h3", "mb-5 font-heading text-2xl font-medium", "旅の風景"),
    );
    const gallery = createElement("div", "grid gap-4 sm:grid-cols-2");
    spot.gallery.forEach((imageData) => {
      gallery.append(createGalleryCard(imageData, spot.name));
    });
    gallerySection.append(gallery);
    article.append(gallerySection);

    const accessSection = createElement("section", "mt-10 grid gap-6 border-t border-ink/10 pt-8 sm:mt-14 sm:pt-10 lg:grid-cols-2 lg:gap-10");
    const accessInfo = createElement("div", "min-w-0");
    accessInfo.append(createElement("h3", "mb-3 font-heading text-2xl font-medium", "アクセス"));
    const accessList = createElement("dl", "divide-y divide-ink/10");
    appendAccessItem(accessList, "住所", spot.access.address);
    appendAccessItem(accessList, "最寄り駅・交通", spot.access.nearestStation);
    appendAccessItem(accessList, "旅のメモ", spot.access.notes);
    accessInfo.append(accessList);

    const map = createMapFrame(spot);
    accessSection.append(accessInfo);
    if (map) {
      const mapContainer = createElement("div", "min-w-0");
      mapContainer.append(
        createElement("h3", "mb-3 font-heading text-2xl font-medium", "地図"),
        map
      );
      accessSection.append(mapContainer);
    }
    article.append(accessSection);
    return article;
  }

  function renderSpotNavigation() {
    const navigation = getRequiredElement("#spot-navigation");
    navigation.replaceChildren(...SPOTS_DATA.map(createSpotNavigation));
  }

  function renderSpots() {
    const cards = getRequiredElement("#spot-index-cards");
    const articles = getRequiredElement("#spots-container");
    cards.replaceChildren(...SPOTS_DATA.map(createSpotCard));
    articles.replaceChildren(...SPOTS_DATA.map(createSpotArticle));
  }

  function setupTopButton(gsap, ScrollTrigger, reducedMotion) {
    const button = getRequiredElement("#back-to-top");
    const index = getRequiredElement("#spot-index");
    const getScrollThreshold = () =>
      index.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.85;

    button.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? "auto" : "smooth"
      });
    });

    if (!gsap || !ScrollTrigger) {
      const updateVisibility = () => {
        button.hidden = window.scrollY < getScrollThreshold();
      };
      window.addEventListener("scroll", updateVisibility, { passive: true });
      window.addEventListener("resize", updateVisibility);
      updateVisibility();
      return;
    }

    const setVisibility = (visible) => {
      gsap.to(button, {
        autoAlpha: visible ? 1 : 0,
        y: visible ? 0 : 10,
        duration: reducedMotion ? 0 : 0.25,
        overwrite: true
      });
    };

    gsap.set(button, {
      autoAlpha: window.scrollY >= getScrollThreshold() ? 1 : 0,
      y: window.scrollY >= getScrollThreshold() ? 0 : 10
    });

    ScrollTrigger.create({
      trigger: index,
      start: "top 85%",
      onEnter: () => setVisibility(true),
      onLeaveBack: () => setVisibility(false),
      onRefresh: () => setVisibility(window.scrollY >= getScrollThreshold())
    });
  }

  function setupAnimations() {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (gsap && ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);

      if (!reducedMotion) {
        const heroElements = [
          getRequiredElement("#hero-title"),
          getRequiredElement("#hero-tagline"),
          getRequiredElement("#hero-lead")
        ];
        gsap.fromTo(
          heroElements,
          { autoAlpha: 0, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.12,
            ease: "power2.out"
          }
        );
        gsap.fromTo(
          getRequiredElement("#main-visual-image"),
          { autoAlpha: 0, y: 14 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            delay: 0.2,
            ease: "power2.out"
          }
        );

        gsap.utils.toArray(".spot-heading, .chapter-block, .gallery-card").forEach((element) => {
          gsap.fromTo(
            element,
            { autoAlpha: 0, y: 18 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.65,
              ease: "power2.out",
              scrollTrigger: {
                trigger: element,
                start: "top 88%",
                once: true
              }
            }
          );
        });
      }

      ScrollTrigger.refresh();
    }

    setupTopButton(gsap, ScrollTrigger, reducedMotion);
  }

  function initializePage() {
    setSiteConfig();
    validateSpotData();
    renderSpotNavigation();
    renderSpots();
    setupAnimations();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePage, { once: true });
  } else {
    initializePage();
  }
})();
