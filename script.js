const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const revealItems = [...document.querySelectorAll(".reveal")];
const counters = [...document.querySelectorAll("[data-count]")];
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const portfolioItems = [...document.querySelectorAll(".portfolio-item")];
const reviewToggle = document.querySelector("[data-review-toggle]");
const reviewGrid = document.querySelector("[data-review-grid]");
const contactForm = document.querySelector("[data-contact-form]");
const formStatus = document.querySelector("[data-form-status]");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setHeaderState() {
  header.classList.toggle("scrolled", window.scrollY > 16);
}

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

navToggle?.addEventListener("click", () => {
  const open = document.body.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    document.body.classList.remove("nav-open");
    navToggle?.setAttribute("aria-expanded", "false");
    navToggle?.setAttribute("aria-label", "Open navigation");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);

function showVisibleRevealItems() {
  revealItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      item.classList.add("is-visible");
      revealObserver.unobserve(item);
    }
  });
}

function showHashTarget() {
  if (!window.location.hash) {
    return;
  }

  const target = document.querySelector(window.location.hash);
  if (target?.classList.contains("reveal")) {
    target.classList.add("is-visible");
    revealObserver.unobserve(target);
  }
}

revealItems.forEach((item) => {
  const rect = item.getBoundingClientRect();
  if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
    item.classList.add("is-visible");
    return;
  }

  revealObserver.observe(item);
});

window.addEventListener("load", () => {
  showHashTarget();
  window.setTimeout(showVisibleRevealItems, 80);
});

window.addEventListener("hashchange", () => {
  showHashTarget();
  window.setTimeout(showVisibleRevealItems, 80);
});

function animateCounter(el) {
  const target = Number(el.dataset.count || 0);
  const suffix = el.dataset.suffix || "";
  const prefix = el.dataset.prefix || "";
  const duration = 950;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);

    if (prefix) {
      el.textContent = prefix;
    } else {
      el.textContent = `${value}${suffix}`;
    }

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.45 }
);

counters.forEach((counter) => counterObserver.observe(counter));

const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const navObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-30% 0px -55% 0px" }
);

sections.forEach((section) => navObserver.observe(section));

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => item.classList.toggle("active", item === button));

    portfolioItems.forEach((item) => {
      const show = filter === "all" || item.dataset.category === filter;
      item.classList.toggle("is-hidden", !show);
    });
  });
});

reviewToggle?.addEventListener("click", () => {
  const willOpen = reviewGrid.hasAttribute("hidden");
  reviewGrid.toggleAttribute("hidden", !willOpen);
  reviewToggle.setAttribute("aria-expanded", String(willOpen));
  reviewToggle.textContent = willOpen ? "Hide Client Reviews" : "Show Client Reviews";

  if (willOpen) {
    window.setTimeout(() => {
      reviewGrid.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
    }, 80);
  }
});

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(contactForm);
  const name = data.get("name");
  const email = data.get("email");
  const channel = data.get("channel");
  const message = data.get("message");

  formStatus.textContent = "Audit request prepared. Opening Gmail...";

  const subject = `Free Channel Audit Request - ${name}`;
  const body = `Name: ${name}\nEmail: ${email}\nChannel: ${channel}\n\nGoal:\n${message}`;
  const gmailUrl =
    `https://mail.google.com/mail/?view=cm&fs=1&to=assetomarketing@gmail.com&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  const gmailWindow = window.open(gmailUrl, "_blank");
  if (gmailWindow) {
    gmailWindow.opener = null;
  } else {
    window.location.href = gmailUrl;
  }
  contactForm.reset();
});

function initHeroCanvas() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || prefersReducedMotion) {
    return;
  }

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let rafId = 0;

  const nodes = Array.from({ length: 30 }, (_, index) => ({
    x: Math.random(),
    y: Math.random(),
    r: 1.5 + Math.random() * 2.5,
    speed: 0.00018 + Math.random() * 0.0003,
    offset: index * 0.22,
  }));

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.floor(width * ratio));
    canvas.height = Math.max(1, Math.floor(height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.globalAlpha = 0.7;

    nodes.forEach((node, index) => {
      const x = width * (0.46 + node.x * 0.54);
      const wave = Math.sin(time * node.speed + node.offset) * 22;
      const y = height * node.y + wave;

      ctx.beginPath();
      ctx.arc(x, y, node.r, 0, Math.PI * 2);
      ctx.fillStyle = index % 4 === 0 ? "rgba(11, 126, 232, 0.86)" : "rgba(17, 19, 22, 0.26)";
      ctx.fill();
    });

    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const ax = width * (0.46 + a.x * 0.54);
      const ay = height * a.y + Math.sin(time * a.speed + a.offset) * 22;
      const bx = width * (0.46 + b.x * 0.54);
      const by = height * b.y + Math.sin(time * b.speed + b.offset) * 22;
      const distance = Math.hypot(ax - bx, ay - by);

      if (distance < 210) {
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.strokeStyle = `rgba(17, 19, 22, ${0.16 - distance / 1700})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    const chartX = width * 0.68;
    const chartY = height * 0.58;
    const bars = [76, 112, 144, 96, 168, 132];

    bars.forEach((bar, index) => {
      const pulse = Math.sin(time * 0.001 + index) * 10;
      ctx.fillStyle = index === 4 ? "rgba(11, 126, 232, 0.72)" : "rgba(17, 19, 22, 0.16)";
      ctx.fillRect(chartX + index * 28, chartY - bar - pulse, 13, bar + pulse);
    });

    ctx.restore();
    rafId = requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  rafId = requestAnimationFrame(draw);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      rafId = requestAnimationFrame(draw);
    }
  });
}

initHeroCanvas();
