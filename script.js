/* ─────────────────────────────
   CASA SALVIA · PREMIUM INIT
───────────────────────────── */

const body = document.body;
const isTouch = window.matchMedia("(pointer: coarse)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ─────────────────────────────
   CUSTOM CURSOR
───────────────────────────── */

const cursorDot = document.getElementById("cursor-dot");
const cursorRing = document.getElementById("cursor-ring");

let mouseX = 0;
let mouseY = 0;
let ringX = 0;
let ringY = 0;

if (!isTouch && cursorDot && cursorRing && !reduceMotion) {
  document.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;

    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  function animateCursorRing() {
    ringX += (mouseX - ringX) * 0.14;
    ringY += (mouseY - ringY) * 0.14;

    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursorRing);
  }

  animateCursorRing();

  document
    .querySelectorAll("a, button, input, textarea, select, .dish-lines span, .details-grid div")
    .forEach((element) => {
      element.addEventListener("mouseenter", () => {
        body.classList.add("cursor-hover");
      });

      element.addEventListener("mouseleave", () => {
        body.classList.remove("cursor-hover");
      });
    });
} else {
  body.style.cursor = "auto";
}

/* ─────────────────────────────
   SCROLL PROGRESS
───────────────────────────── */

const progressBar = document.getElementById("progress-bar");

function updateProgress() {
  if (!progressBar) return;

  const scrollTop = window.scrollY;
  const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = documentHeight > 0 ? (scrollTop / documentHeight) * 100 : 0;

  progressBar.style.width = `${progress}%`;
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

/* ─────────────────────────────
   LANGUAGE SWITCH
───────────────────────────── */

const langBtns = document.querySelectorAll(".lang-btn");
const translatableElements = document.querySelectorAll("[data-ka][data-it]");
const soundLabel = document.querySelector(".sound-label");
const soundBtn = document.getElementById("soundBtn");

let currentLang = "ka";
let musicPlaying = false;

const placeholders = {
  ka: {
    name: "სახელი",
    phone: "ტელეფონი",
    message: "შეტყობინება"
  },
  it: {
    name: "Nome",
    phone: "Telefono",
    message: "Messaggio"
  }
};

function setLanguage(lang) {
  currentLang = lang;
  body.dataset.lang = lang;
  document.documentElement.lang = lang;

  translatableElements.forEach((element) => {
    const value = element.dataset[lang];
    if (value) element.textContent = value;
  });

  const nameInput = document.querySelector("input[name='name']");
  const phoneInput = document.querySelector("input[name='phone']");
  const messageInput = document.querySelector("textarea[name='message']");

  if (nameInput) nameInput.placeholder = placeholders[lang].name;
  if (phoneInput) phoneInput.placeholder = placeholders[lang].phone;
  if (messageInput) messageInput.placeholder = placeholders[lang].message;

  langBtns.forEach((button) => {
    const isActive = button.dataset.lang === lang;

    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive ? "true" : "false");
  });

  if (soundLabel) {
    soundLabel.textContent = musicPlaying
      ? lang === "ka"
        ? "პაუზა"
        : "pausa"
      : lang === "ka"
        ? "მუსიკა"
        : "musica";
  }

  if (soundBtn) {
    soundBtn.setAttribute(
      "aria-label",
      musicPlaying
        ? lang === "ka"
          ? "მუსიკის შეჩერება"
          : "Metti in pausa la musica"
        : lang === "ka"
          ? "მუსიკის ჩართვა"
          : "Riproduci musica"
    );
  }
}

langBtns.forEach((button) => {
  button.addEventListener("click", () => {
    const lang = button.dataset.lang;
    if (!lang || lang === currentLang) return;

    setLanguage(lang);
  });
});

/* ─────────────────────────────
   MUSIC
───────────────────────────── */

const music = document.getElementById("bgMusic");
let fadeTimer = null;

function fadeAudio(audio, from, to, duration, done) {
  clearInterval(fadeTimer);

  const steps = 28;
  const stepTime = duration / steps;
  let currentStep = 0;

  fadeTimer = setInterval(() => {
    currentStep++;

    const progress = currentStep / steps;
    const eased = 1 - Math.pow(1 - progress, 3);

    audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));

    if (currentStep >= steps) {
      clearInterval(fadeTimer);
      audio.volume = to;

      if (done) done();
    }
  }, stepTime);
}

if (soundBtn && music) {
  music.volume = 0;

  soundBtn.addEventListener("click", async () => {
    try {
      clearInterval(fadeTimer);

      if (!musicPlaying) {
        music.volume = 0;
        await music.play();

        musicPlaying = true;
        soundBtn.classList.add("playing");
        fadeAudio(music, 0, 0.28, 1100);
      } else {
        musicPlaying = false;
        soundBtn.classList.remove("playing");

        fadeAudio(music, music.volume, 0, 700, () => {
          music.pause();
        });
      }

      setLanguage(currentLang);
    } catch {
      musicPlaying = false;
      soundBtn.classList.remove("playing");
      setLanguage(currentLang);
    }
  });
}

/* ─────────────────────────────
   RSVP FORM
───────────────────────────── */

const form = document.getElementById("rsvpForm");
const successMsg = document.getElementById("successMsg");

if (form && successMsg) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const submitBtn = form.querySelector("button[type='submit']");
    const originalText = submitBtn ? submitBtn.textContent : "";

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = currentLang === "ka" ? "იგზავნება..." : "invio...";
    }

    setTimeout(() => {
      form.style.display = "none";

      successMsg.style.display = "block";
      successMsg.classList.add("visible");

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    }, 500);
  });
}

/* ─────────────────────────────
   REVEAL ON SCROLL
───────────────────────────── */

const revealItems = document.querySelectorAll(".reveal");

if (!reduceMotion && revealItems.length) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.16,
      rootMargin: "0px 0px -8% 0px"
    }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 0.04, 0.22)}s`;
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => {
    item.classList.add("visible");
  });
}

/* ─────────────────────────────
   SOFT PARALLAX
───────────────────────────── */

const parallaxItems = document.querySelectorAll(".hero-bg, .photo-frame, .menu-image");

function updateParallax() {
  if (reduceMotion || isTouch) return;

  const scrollY = window.scrollY;

  parallaxItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    const itemTop = rect.top + scrollY;
    const distance = scrollY - itemTop;
    const movement = distance * 0.035;

    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      item.style.backgroundPosition = `center calc(50% + ${movement}px)`;
    }
  });
}

window.addEventListener("scroll", updateParallax, { passive: true });
updateParallax();

/* ─────────────────────────────
   TAP / CLICK FEEDBACK
───────────────────────────── */

document.querySelectorAll("a, button").forEach((element) => {
  element.addEventListener("pointerdown", () => {
    element.classList.add("is-pressed");
  });

  element.addEventListener("pointerup", () => {
    element.classList.remove("is-pressed");
  });

  element.addEventListener("pointerleave", () => {
    element.classList.remove("is-pressed");
  });

  element.addEventListener("blur", () => {
    element.classList.remove("is-pressed");
  });
});

/* ─────────────────────────────
   SMOOTH ANCHOR OFFSET
───────────────────────────── */

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    const href = anchor.getAttribute("href");

    if (!href || href === "#") return;

    const target = document.querySelector(href);

    if (!target) return;

    event.preventDefault();

    target.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start"
    });
  });
});

/* ─────────────────────────────
   INIT
───────────────────────────── */

setLanguage("ka");
body.classList.add("site-ready");