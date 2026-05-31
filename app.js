const canvas = document.querySelector("#atmosphere");
const context = canvas.getContext("2d");
const meter = document.querySelector(".scroll-meter span");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let width = 0;
let height = 0;
let pixelRatio = 1;
let pointerX = 0;
let pointerY = 0;
let targetScroll = window.scrollY;
let currentScroll = window.scrollY;
let rafId = 0;
let autoScrollFrame = 0;

const sparks = Array.from({ length: 140 }, (_, index) => ({
  angle: index * 0.52,
  radius: 90 + (index % 42) * 7,
  speed: 0.001 + (index % 8) * 0.00028,
  size: 0.9 + (index % 5) * 0.38,
  depth: 0.28 + (index % 14) / 14,
}));

function splitHeadlines() {
  document.querySelectorAll(".headline").forEach((headline) => {
    const words = headline.textContent.trim().split(/\s+/);
    headline.textContent = "";
    words.forEach((word, index) => {
      const wrapper = document.createElement("span");
      const inner = document.createElement("span");
      wrapper.className = "word";
      inner.textContent = word;
      inner.style.transitionDelay = `${index * 72}ms`;
      wrapper.append(inner);
      headline.append(wrapper, " ");
    });
  });
}

function observeMotion() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
        }
      });
    },
    { threshold: 0.24 },
  );

  document.querySelectorAll(".section, .reveal").forEach((element) => observer.observe(element));
}

function resize() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * pixelRatio);
  canvas.height = Math.floor(height * pixelRatio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function drawLens(time) {
  const centerX = width * (0.68 + pointerX * 0.028);
  const centerY = height * (0.42 + pointerY * 0.028);
  const radius = Math.min(width, height) * 0.14;
  const spin = time * 0.00018 + currentScroll * 0.0008;

  context.save();
  for (let index = 0; index < 8; index += 1) {
    const angle = spin + index * (Math.PI / 4);
    const next = spin + (index + 1) * (Math.PI / 4);
    const gradient = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 1.4);
    gradient.addColorStop(0, "rgba(248, 241, 231, 0.05)");
    gradient.addColorStop(1, index % 2 ? "rgba(247, 184, 75, 0.18)" : "rgba(159, 230, 255, 0.16)");
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
    context.lineTo(centerX + Math.cos(next) * radius * 1.18, centerY + Math.sin(next) * radius * 0.86);
    context.closePath();
    context.fillStyle = gradient;
    context.fill();
    context.strokeStyle = "rgba(248, 241, 231, 0.16)";
    context.stroke();
  }
  context.restore();
}

function render(time = 0) {
  context.clearRect(0, 0, width, height);

  sparks.forEach((spark) => {
    const drift = time * spark.speed + currentScroll * 0.0008;
    const x =
      width / 2 +
      Math.cos(spark.angle + drift) * spark.radius * spark.depth +
      pointerX * 34 * spark.depth;
    const y =
      height / 2 +
      Math.sin(spark.angle * 0.76 + drift) * spark.radius * 0.72 +
      pointerY * 28 * spark.depth;

    context.beginPath();
    context.arc(x, y, spark.size, 0, Math.PI * 2);
    context.fillStyle = spark.depth > 0.86 ? "rgba(247, 184, 75, 0.68)" : "rgba(248, 241, 231, 0.3)";
    context.fill();
  });

  drawLens(time);
  requestAnimationFrame(render);
}

function updateMeter() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? window.scrollY / max : 0;
  meter.style.height = `${Math.min(1, Math.max(0, progress)) * 100}%`;
}

function smoothScroll() {
  const distance = targetScroll - currentScroll;
  currentScroll += distance * 0.07;
  autoScrollFrame = 2;
  window.scrollTo(0, currentScroll);

  if (Math.abs(distance) > 0.5) {
    rafId = requestAnimationFrame(smoothScroll);
  } else {
    currentScroll = targetScroll;
    window.scrollTo(0, targetScroll);
    rafId = 0;
  }
}

function setupScroll() {
  if (reduceMotion) return;

  window.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      const max = document.documentElement.scrollHeight - window.innerHeight;
      targetScroll = Math.max(0, Math.min(max, targetScroll + event.deltaY * 0.76));
      if (!rafId) rafId = requestAnimationFrame(smoothScroll);
    },
    { passive: false },
  );

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const target = document.querySelector(link.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      targetScroll = target.offsetTop;
      if (!rafId) rafId = requestAnimationFrame(smoothScroll);
    });
  });
}

window.addEventListener("resize", resize);
window.addEventListener("scroll", () => {
  if (autoScrollFrame > 0) {
    autoScrollFrame -= 1;
  } else {
    targetScroll = window.scrollY;
    currentScroll = window.scrollY;
  }
  updateMeter();
});
window.addEventListener("pointermove", (event) => {
  pointerX = event.clientX / window.innerWidth - 0.5;
  pointerY = event.clientY / window.innerHeight - 0.5;
});

splitHeadlines();
observeMotion();
resize();
setupScroll();
updateMeter();
requestAnimationFrame(render);
