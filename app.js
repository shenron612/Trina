const CORRECT_PIN = "123456"; // Change this to your desired 6-digit passcode
const MAX_PIN_LENGTH = 6;

let currentPin = "";

const lockScreen = document.getElementById("lock-screen");
const mainContent = document.getElementById("main-content");
const dots = Array.from(document.querySelectorAll(".pin-dot"));
const pinDotsContainer = document.getElementById("pin-dots");
const pinMessage = document.getElementById("pin-message");
const submitBtn = document.getElementById("submit-btn");

function renderDots() {
  dots.forEach((dot, index) => {
    dot.classList.toggle("filled", index < currentPin.length);
  });
}

function setMessage(text) {
  pinMessage.textContent = text;
}

function appendDigit(digit) {
  if (currentPin.length >= MAX_PIN_LENGTH) return;
  currentPin += digit;
  setMessage("");
  renderDots();
}

function deleteDigit() {
  if (!currentPin.length) return;
  currentPin = currentPin.slice(0, -1);
  setMessage("");
  renderDots();
}

function clearPin() {
  currentPin = "";
  setMessage("");
  renderDots();
}

function triggerWrongPin() {
  setMessage("Incorrect passcode. Try again.");
  pinDotsContainer.classList.remove("shake");
  void pinDotsContainer.offsetWidth; // Reflow to restart shake animation
  pinDotsContainer.classList.add("shake");
  currentPin = "";
  renderDots();
}

function unlockSite() {
  setMessage("");
  lockScreen.classList.add("unlocking");
  setTimeout(() => {
    lockScreen.classList.add("hidden");
    mainContent.classList.remove("hidden");

    requestAnimationFrame(() => {
      buildFlowerVortex();
      updateWreathSplit();
      updateLetterTypewriter();
    });
  }, 450);
}

function checkPin() {
  if (currentPin.length < MAX_PIN_LENGTH) {
    setMessage(`Enter all ${MAX_PIN_LENGTH} digits.`);
    return;
  }

  if (currentPin === CORRECT_PIN) {
    unlockSite();
  } else {
    triggerWrongPin();
  }
}

document.querySelectorAll(".key-btn[data-digit]").forEach((btn) => {
  btn.addEventListener("click", () => appendDigit(btn.dataset.digit));
});

document.querySelector('.key-btn[data-action="clear"]').addEventListener("click", clearPin);
document.querySelector('.key-btn[data-action="delete"]').addEventListener("click", deleteDigit);
submitBtn.addEventListener("click", checkPin);

// Optional keyboard support on desktop
document.addEventListener("keydown", (event) => {
  if (!mainContent.classList.contains("hidden")) return;

  if (/^[0-9]$/.test(event.key)) {
    appendDigit(event.key);
  } else if (event.key === "Backspace") {
    deleteDigit();
  } else if (event.key === "Escape") {
    clearPin();
  } else if (event.key === "Enter") {
    checkPin();
  }
});

const wreathSection = document.getElementById("wreath-section");
const wreathLeft = document.getElementById("wreath-left");
const wreathRight = document.getElementById("wreath-right");
const wreathBadge = document.getElementById("wreath-badge");

const FLOWER_IMAGES = [
  "photos/flowers/flower1.jpeg",
  "photos/flowers/flower2.jpeg",
  "photos/flowers/flower3.jpeg",
  "photos/flowers/flower4.jpeg",
  "photos/flowers/flower5.jpeg",
  "photos/flowers/flower6.jpeg",
  "photos/flowers/flower7.jpeg",
  "photos/flowers/flower8.jpeg",
  "photos/flowers/flower9.jpeg",
  "photos/flowers/flower10.jpeg",
  "photos/flowers/flower11.jpeg",
  "photos/flowers/flower12.jpeg"
];

const vortexEl = document.getElementById("flower-vortex");
const wreathSectionEl = document.getElementById("wreath-section");
const wreathBadgeEl = document.getElementById("wreath-badge");

function buildFlowerVortex() {
  if (!vortexEl) return;
  vortexEl.innerHTML = "";

  const isMobile = window.innerWidth < 600;
  const rings = [
    { radius: isMobile ? 105 : 165, size: isMobile ? 76 : 112, twist: 0, factor: 0.25, scrollOnly: false },
    { radius: isMobile ? 128 : 200, size: isMobile ? 84 : 124, twist: 15, factor: 0.45, scrollOnly: false },
    { radius: isMobile ? 148 : 235, size: isMobile ? 96 : 138, twist: 8, factor: 0.65, scrollOnly: true },
    { radius: isMobile ? 168 : 270, size: isMobile ? 108 : 154, twist: 22, factor: 0.85, scrollOnly: true },
    { radius: isMobile ? 188 : 305, size: isMobile ? 120 : 170, twist: 12, factor: 1.05, scrollOnly: true },
    { radius: isMobile ? 210 : 340, size: isMobile ? 132 : 188, twist: 26, factor: 1.25, scrollOnly: true }
  ];

  rings.forEach((ring, ringIdx) => {
    FLOWER_IMAGES.forEach((src, index) => {
      const shiftedSrc = FLOWER_IMAGES[(index + ringIdx * 3) % FLOWER_IMAGES.length];
      const angle = (360 / FLOWER_IMAGES.length) * index + ring.twist;
      const img = document.createElement("img");
      img.src = shiftedSrc;
      img.alt = "";
      img.className = "vortex-flower";
      img.dataset.scrollOnly = ring.scrollOnly ? "1" : "0";
      img.style.setProperty("--angle", `${angle}deg`);
      img.style.setProperty("--radius", `${-ring.radius}px`);
      img.style.setProperty("--flower-size", `${ring.size}px`);
      img.style.setProperty("--layer-factor", `${ring.factor}`);
      img.style.setProperty("--flower-opacity", ring.scrollOnly ? "0" : "1");
      vortexEl.appendChild(img);
    });
  });
}

function updateWreathSplit() {
  if (!wreathSectionEl || !vortexEl) return;

  const rect = wreathSectionEl.getBoundingClientRect();
  const scrollable = wreathSectionEl.offsetHeight - window.innerHeight;
  const progress = scrollable > 0
    ? Math.min(Math.max(-rect.top / scrollable, 0), 1)
    : 0;

  const spinDeg = progress * 260;
  const scale = 1 + progress * 1.35;
  const spreadPx = progress * 85;

  vortexEl.style.setProperty("--vortex-spin", `${spinDeg}deg`);
  vortexEl.style.setProperty("--vortex-scale", `${scale}`);
  vortexEl.style.setProperty("--vortex-spread", `${spreadPx}px`);

  const extraFlowers = vortexEl.querySelectorAll('.vortex-flower[data-scroll-only="1"]');
  const extraOpacity = Math.min(Math.max(progress / 0.55, 0), 1);
  extraFlowers.forEach((flower) => {
    flower.style.setProperty("--flower-opacity", extraOpacity.toFixed(2));
  });

  if (wreathBadgeEl) {
    const badgeOpacity = Math.max(1 - progress * 2.5, 0);
    const badgeScale = Math.max(1 - progress * 0.25, 0.75);
    wreathBadgeEl.style.setProperty("--badge-opacity", badgeOpacity.toFixed(2));
    wreathBadgeEl.style.setProperty("--badge-scale", badgeScale.toFixed(2));
  }
}

buildFlowerVortex();
updateWreathSplit();
window.addEventListener("resize", () => {
  buildFlowerVortex();
  updateWreathSplit();
}, { passive: true });
window.addEventListener("scroll", updateWreathSplit, { passive: true });

/* ==================== AUTO TYPEWRITER FOR LOVE LETTER ==================== */
const letterCardEl = document.querySelector(".letter-card");
const letterParts = letterCardEl
  ? Array.from(letterCardEl.querySelectorAll("p")).map((el) => {
      const fullText = el.textContent.replace(/\s+/g, " ").trim();
      el.textContent = "";
      return { el, fullText };
    })
  : [];

const totalLetterChars = letterParts.reduce((sum, part) => sum + part.fullText.length, 0);
let hasTypedLetter = false;

function runLetterTypewriter() {
  if (hasTypedLetter || !letterParts.length || !totalLetterChars) return;
  if (mainContent && mainContent.classList.contains("hidden")) return;

  hasTypedLetter = true;
  let currentCharIndex = 0;

  const timer = setInterval(() => {
    currentCharIndex += 1;
    let remaining = currentCharIndex;

    letterParts.forEach(({ el, fullText }) => {
      if (remaining <= 0) {
        el.textContent = "";
        return;
      }
      const count = Math.min(remaining, fullText.length);
      el.textContent = fullText.slice(0, count);
      remaining -= count;
    });

    if (currentCharIndex >= totalLetterChars) {
      clearInterval(timer);
      letterCardEl.classList.add("typed-done");
    }
  }, 55); // Adjust speed in ms (higher = slower)
}

const letterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        runLetterTypewriter();
      }
    });
  },
  { threshold: 0.25 }
);

if (letterCardEl) {
  letterObserver.observe(letterCardEl);
}
/* ==================== OUR TOP SONGS (SPOTIFY EMBEDS) ==================== */
const SONGS = [
  {
    title: "IDGAF by Dua Lipa",
    spotifyUrl: "https://open.spotify.com/track/76cy1WJvNGJTj78UqeA5zr?si=0de4f918fe7e4654"
  },
  {
    title: "Infinity by Jaymes Young",
    spotifyUrl: "https://open.spotify.com/track/1SOClUWhOi8vHZYMz3GluK?si=5e635ce876734a4a"
  },
  {
    title: "Paper Loving by Christopher Martin ",
    spotifyUrl: "https://open.spotify.com/track/49z1D7SRFdS64UGaTNdAzW?si=9981618aed3c414a"
  },
  {
    title: "Freaked Out by Fat Papi, Prodshushy",
    spotifyUrl: "https://open.spotify.com/track/7pBzCp7qNLlsH6rzEFkSwN?si=3cc31b4a20f8480e"
  },
  {
    title: "Blue Bird by Akano",
    spotifyUrl: "https://open.spotify.com/track/1bEnIDpwKsyhDauHVoMz6t?si=d9c4fc49e0794241"
  }
];

const songsGrid = document.getElementById("songs-grid");

function getSpotifyEmbedUrl(url) {
  if (!url) return "";
  const match = url.match(/open\.spotify\.com\/track\/([a-zA-Z0-9]+)/);
  if (!match) return "";
  return `https://open.spotify.com/embed/track/${match[1]}?utm_source=generator&theme=0`;
}

function buildSongsSection() {
  if (!songsGrid) return;
  songsGrid.innerHTML = "";

  SONGS.forEach((song) => {
    const embedUrl = getSpotifyEmbedUrl(song.spotifyUrl);
    if (!embedUrl) return;

    const card = document.createElement("div");
    card.className = "spotify-embed-card";

    card.innerHTML = `
      <iframe
        src="${embedUrl}"
        width="100%"
        height="152"
        frameborder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        title="${song.title} on Spotify"
      ></iframe>
    `;

    songsGrid.appendChild(card);
  });
}

/* ==================== TILED HEARTS & TYPEWRITER FINALE ==================== */
const FINALE_PHRASE = "I love you, to the moon and back.";

const heartsPattern = document.getElementById("hearts-pattern");
const finaleSection = document.getElementById("finale-section");
const typedFinale = document.getElementById("typed-finale");

let hasTypedFinale = false;

function buildHeartsBackdrop() {
  if (!heartsPattern) return;
  heartsPattern.innerHTML = "";
  const heartCount = 180;
  for (let i = 0; i < heartCount; i++) {
    const heart = document.createElement("span");
    heart.className = "mini-heart";
    heart.textContent = "♥";
    heartsPattern.appendChild(heart);
  }
}

function runFinaleTypewriter() {
  if (hasTypedFinale || !typedFinale) return;
  const mainEl = document.getElementById("main-content");
  if (mainEl && mainEl.classList.contains("hidden")) return;

  hasTypedFinale = true;
  typedFinale.textContent = "";
  let idx = 0;

  const timer = setInterval(() => {
    typedFinale.textContent += FINALE_PHRASE.charAt(idx);
    idx += 1;
    if (idx >= FINALE_PHRASE.length) {
      clearInterval(timer);
      typedFinale.classList.add("done");
    }
  }, 65);
}

const finaleObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        runFinaleTypewriter();
      }
    });
  },
  { threshold: 0.3 }
);

if (finaleSection) {
  finaleObserver.observe(finaleSection);
}

buildSongsSection();
buildHeartsBackdrop();