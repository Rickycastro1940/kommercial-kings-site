document.documentElement.classList.add("js-enabled");

// Header scroll polish
const siteHeader = document.querySelector("#site-header");
const updateHeader = () => siteHeader.classList.toggle("is-scrolled", window.scrollY > 20);
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// Mobile navigation
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

const closeMenu = () => {
  navigation.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open navigation");
};

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  navigation.classList.toggle("is-open", !isOpen);
});

navigation.addEventListener("click", event => {
  if (event.target.closest("a")) closeMenu();
});

document.addEventListener("click", event => {
  if (navigation.classList.contains("is-open") && !navigation.contains(event.target) && !menuButton.contains(event.target)) {
    closeMenu();
  }
});

// Active nav highlight & reveal animations
const navAnchors = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const trackedSections = navAnchors
  .map(link => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchors.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-40% 0px -50% 0px" });

  trackedSections.forEach(sec => navObserver.observe(sec));

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));
} else {
  document.querySelectorAll(".reveal").forEach(el => el.classList.add("is-visible"));
}

// Service card quick-inquire pre-selection
const serviceSelect = document.querySelector("#service");
const contactSection = document.querySelector("#contact");
document.querySelectorAll("[data-select-service]").forEach(btn => {
  btn.addEventListener("click", () => {
    const value = btn.getAttribute("data-select-service");
    if (serviceSelect) serviceSelect.value = value;
    contactSection.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => document.querySelector("#name")?.focus({ preventScroll: true }), 450);
  });
});

// Pause other MP3 demos when one starts playing
const demoPlayers = document.querySelectorAll(".demo-audio");
demoPlayers.forEach(player => {
  player.addEventListener("play", () => {
    demoPlayers.forEach(other => {
      if (other !== player) other.pause();
    });
  });
});

// Approach focus switcher
const focusData = {
  events: {
    label: "Event Campaigns",
    code: "KK / 01",
    caption: "High-energy promos built to fill venues.",
    points: [
      "Signature high-energy voiceovers tailored for concerts, festivals, and nightlife",
      "Fast-turn vertical & widescreen promo cuts ready for Instagram, TikTok, and YouTube",
      "Coordinated ad creative built to drive ticket sales and buzz before doors open"
    ]
  },
  brands: {
    label: "Brand Commercials",
    code: "KK / 02",
    caption: "Memorable spots with main-character energy.",
    points: [
      "Custom scripts, voice talent, and video creative aligned to your brand identity",
      "AI-forward visuals that elevate small and growing businesses to prime-time polish",
      "Personal attention from first concept call through final master delivery"
    ]
  },
  media: {
    label: "Multi-Channel Media",
    code: "KK / 03",
    caption: "One voice across every screen and street.",
    points: [
      "One creative partner across radio, TV, social feeds, digital, and billboards",
      "Mobile-first ideas engineered for how audiences actually watch and scroll today",
      "Consistent messaging from highway boards to smartphone screens"
    ]
  }
};

const focusTabs = document.querySelectorAll(".focus-tab");
const focusPoints = document.querySelector("#focus-points");
const boardLabel = document.querySelector("#board-label");
const boardCode = document.querySelector("#board-code");
const boardCaption = document.querySelector("#board-caption");

focusTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    const key = tab.getAttribute("data-focus");
    const data = focusData[key];
    if (!data) return;
    focusTabs.forEach(t => {
      const active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    boardLabel.textContent = data.label;
    boardCode.textContent = data.code;
    boardCaption.textContent = data.caption;
    focusPoints.replaceChildren(
      ...data.points.map(item => {
        const li = document.createElement("li");
        li.textContent = item;
        return li;
      })
    );
  });
});

// Video Lightbox Modal
const videoModal = document.querySelector("#video-modal");
const modalVideoWrap = document.querySelector("#modal-video-wrap");
const modalTitle = document.querySelector("#modal-title");
const modalYtLink = document.querySelector("#modal-yt-link");
const modalClose = document.querySelector("#modal-close");
let lastFocusedElement = null;

const openVideoModal = (videoId, title) => {
  lastFocusedElement = document.activeElement;
  modalTitle.textContent = title || "Promo Preview";
  modalYtLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`;

  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
  iframe.title = title || "Promo Preview";
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
  iframe.allowFullscreen = true;
  modalVideoWrap.replaceChildren(iframe);

  videoModal.classList.add("is-open");
  videoModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  modalClose.focus();
};

const closeVideoModal = () => {
  if (!videoModal.classList.contains("is-open")) return;
  videoModal.classList.remove("is-open");
  videoModal.setAttribute("aria-hidden", "true");
  modalVideoWrap.replaceChildren();
  document.body.style.overflow = "";
  if (lastFocusedElement) lastFocusedElement.focus();
};

document.querySelectorAll("[data-video-id]").forEach(trigger => {
  trigger.addEventListener("click", () => {
    openVideoModal(trigger.getAttribute("data-video-id"), trigger.getAttribute("data-video-title"));
  });
});

modalClose.addEventListener("click", closeVideoModal);
videoModal.addEventListener("click", event => {
  if (event.target === videoModal) closeVideoModal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeVideoModal();
    closeMenu();
  }
});

// Toast helper
const toast = document.querySelector("#toast");
let toastTimer;
const showToast = message => {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2800);
};

// Contact Form (Email + WhatsApp + Copy fallback)
const contactForm = document.querySelector("#contact-form");

const buildInquiryText = () => {
  const formData = new FormData(contactForm);
  const business = formData.get("business")?.toString().trim();
  const timeline = formData.get("timeline")?.toString().trim();
  return {
    subject: `Project inquiry${business ? ` — ${business}` : ""}`,
    body: [
      `Name: ${formData.get("name") || "Not provided"}`,
      `Business / Event: ${business || "Not provided"}`,
      `Interested in: ${formData.get("service")}`,
      `Target timeline: ${timeline || "Flexible"}`,
      "",
      formData.get("message") || ""
    ].join("\n")
  };
};

contactForm.addEventListener("submit", event => {
  event.preventDefault();
  const { subject, body } = buildInquiryText();
  window.location.href = `mailto:kommercialkings1@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

document.querySelector("#whatsapp-submit").addEventListener("click", () => {
  if (!contactForm.reportValidity()) return;
  const { body } = buildInquiryText();
  window.open(`https://wa.me/19549313745?text=${encodeURIComponent("Hi Kommercial Kings!\n\n" + body)}`, "_blank", "noopener,noreferrer");
});

document.querySelector("#copy-inquiry").addEventListener("click", async () => {
  const { body } = buildInquiryText();
  try {
    await navigator.clipboard.writeText(body);
    showToast("Inquiry copied — paste into email or text anytime.");
  } catch {
    showToast("Couldn't access clipboard automatically.");
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("/sw.js"));
}

// GetResponse Weekly Deals Signup
const dealsForm = document.querySelector("#deals-form");
const dealsStatus = document.querySelector("#deals-status");
const dealsSubmit = document.querySelector("#deals-submit");

if (dealsForm && dealsStatus && dealsSubmit) {
  dealsForm.addEventListener("submit", async event => {
    event.preventDefault();
    const formData = new FormData(dealsForm);
    const email = formData.get("email")?.toString().trim() || "";
    const name = formData.get("name")?.toString().trim() || "";

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      dealsStatus.textContent = "Please enter a valid email address.";
      dealsStatus.className = "deals-status is-error";
      return;
    }

    dealsSubmit.disabled = true;
    dealsStatus.textContent = "Adding you to the VIP list...";
    dealsStatus.className = "deals-status";

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Signup failed.");
      dealsStatus.textContent = data.message || "You're in! Watch your inbox for our weekly deals.";
      dealsStatus.className = "deals-status is-success";
      dealsForm.reset();
    } catch (err) {
      dealsStatus.textContent = err.message || "Couldn't sign up right now. Please try again.";
      dealsStatus.className = "deals-status is-error";
    } finally {
      dealsSubmit.disabled = false;
    }
  });
}
