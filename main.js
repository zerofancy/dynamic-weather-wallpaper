const WEATHER_URL = `${window.location.origin}/weather`;
const WEATHER_REFRESH_MS = 10 * 60 * 1000;
const SHOW_CLOCK = true;
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const WEATHER_STORAGE_KEY = "beijing-sky-wallpaper-weather";

const TIME_SEGMENTS = [
  {
    name: "midnight",
    start: 0,
    end: 5,
    top: "#07111f",
    mid: "#10213b",
    bottom: "#1a243f",
    horizonGlow: 0.08,
    cloudAlpha: 0.14,
    mist: 0.14,
    stars: 1,
    orbOpacity: 0.8,
    orbColor: "rgba(236, 241, 255, 0.92)",
    orbSize: 96,
    sunHeight: 0.18,
    warmth: 0.04,
  },
  {
    name: "dawn",
    start: 5,
    end: 7,
    top: "#24305e",
    mid: "#53658d",
    bottom: "#f0a171",
    horizonGlow: 0.48,
    cloudAlpha: 0.2,
    mist: 0.2,
    stars: 0.26,
    orbOpacity: 0.9,
    orbColor: "rgba(255, 214, 164, 0.95)",
    orbSize: 118,
    sunHeight: 0.24,
    warmth: 0.52,
  },
  {
    name: "morning",
    start: 7,
    end: 10.5,
    top: "#5f92d7",
    mid: "#8fc4f0",
    bottom: "#f9d5ab",
    horizonGlow: 0.34,
    cloudAlpha: 0.24,
    mist: 0.16,
    stars: 0,
    orbOpacity: 0.96,
    orbColor: "rgba(255, 241, 196, 0.95)",
    orbSize: 124,
    sunHeight: 0.18,
    warmth: 0.26,
  },
  {
    name: "work-start",
    start: 10.5,
    end: 13,
    top: "#6ea7ea",
    mid: "#b1dbff",
    bottom: "#e9f2ff",
    horizonGlow: 0.18,
    cloudAlpha: 0.18,
    mist: 0.1,
    stars: 0,
    orbOpacity: 0.92,
    orbColor: "rgba(255, 247, 211, 0.92)",
    orbSize: 118,
    sunHeight: 0.14,
    warmth: 0.16,
  },
  {
    name: "afternoon",
    start: 13,
    end: 17.5,
    top: "#5d95df",
    mid: "#9cc8f2",
    bottom: "#dfe9ff",
    horizonGlow: 0.12,
    cloudAlpha: 0.2,
    mist: 0.08,
    stars: 0,
    orbOpacity: 0.9,
    orbColor: "rgba(255, 241, 194, 0.9)",
    orbSize: 108,
    sunHeight: 0.16,
    warmth: 0.12,
  },
  {
    name: "sunset",
    start: 17.5,
    end: 19.5,
    top: "#38507d",
    mid: "#915f7d",
    bottom: "#ffaf73",
    horizonGlow: 0.58,
    cloudAlpha: 0.26,
    mist: 0.18,
    stars: 0.08,
    orbOpacity: 0.88,
    orbColor: "rgba(255, 194, 135, 0.95)",
    orbSize: 126,
    sunHeight: 0.28,
    warmth: 0.62,
  },
  {
    name: "off-work",
    start: 19.5,
    end: 21.5,
    top: "#17233e",
    mid: "#36446d",
    bottom: "#7c5775",
    horizonGlow: 0.28,
    cloudAlpha: 0.2,
    mist: 0.2,
    stars: 0.48,
    orbOpacity: 0.82,
    orbColor: "rgba(236, 241, 255, 0.92)",
    orbSize: 102,
    sunHeight: 0.22,
    warmth: 0.22,
  },
  {
    name: "late-night",
    start: 21.5,
    end: 24,
    top: "#08101f",
    mid: "#13233f",
    bottom: "#1e2943",
    horizonGlow: 0.1,
    cloudAlpha: 0.14,
    mist: 0.14,
    stars: 0.95,
    orbOpacity: 0.84,
    orbColor: "rgba(234, 239, 255, 0.92)",
    orbSize: 94,
    sunHeight: 0.18,
    warmth: 0.04,
  },
];

const WEATHER_PRESETS = {
  sunny: {
    cloudBoost: -0.08,
    mistBoost: -0.04,
    brightness: 0.08,
    saturation: 0.06,
    starsPenalty: 0,
    precipitation: "none",
    precipitationDensity: 0,
    veilOpacity: 0.02,
  },
  cloudy: {
    cloudBoost: 0.14,
    mistBoost: 0.03,
    brightness: -0.04,
    saturation: -0.02,
    starsPenalty: 0.18,
    precipitation: "none",
    precipitationDensity: 0,
    veilOpacity: 0.08,
  },
  overcast: {
    cloudBoost: 0.24,
    mistBoost: 0.06,
    brightness: -0.1,
    saturation: -0.12,
    starsPenalty: 0.3,
    precipitation: "none",
    precipitationDensity: 0,
    veilOpacity: 0.12,
  },
  rain: {
    cloudBoost: 0.28,
    mistBoost: 0.12,
    brightness: -0.14,
    saturation: -0.14,
    starsPenalty: 0.6,
    precipitation: "rain",
    precipitationDensity: 0.72,
    veilOpacity: 0.16,
  },
  snow: {
    cloudBoost: 0.18,
    mistBoost: 0.08,
    brightness: 0,
    saturation: -0.06,
    starsPenalty: 0.38,
    precipitation: "snow",
    precipitationDensity: 0.46,
    veilOpacity: 0.14,
  },
  fog: {
    cloudBoost: 0.1,
    mistBoost: 0.22,
    brightness: -0.08,
    saturation: -0.16,
    starsPenalty: 0.48,
    precipitation: "none",
    precipitationDensity: 0,
    veilOpacity: 0.2,
  },
  unknown: {
    cloudBoost: 0.02,
    mistBoost: 0.02,
    brightness: 0,
    saturation: 0,
    starsPenalty: 0.05,
    precipitation: "none",
    precipitationDensity: 0,
    veilOpacity: 0.06,
  },
};

const skyGradientEl = document.getElementById("skyGradient");
const sunMoonEl = document.getElementById("sunMoon");
const cloudsBackEl = document.getElementById("cloudsBack");
const cloudsFrontEl = document.getElementById("cloudsFront");
const mistLayerEl = document.getElementById("mistLayer");
const clockEl = document.getElementById("clock");
const canvas = document.getElementById("effectsCanvas");
const ctx = canvas.getContext("2d");

const state = {
  weather: {
    condition: "unknown",
    temperatureBand: "mild",
    windLevel: "light",
    raw: null,
  },
  scene: null,
  particles: {
    stars: [],
    rain: [],
    snow: [],
  },
  lastFrameTime: 0,
  lastClockValue: "",
};

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function hexToRgb(hex) {
  const normalized = hex.replace("#", "");
  const bigint = parseInt(normalized, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

function rgbToCss({ r, g, b }, alpha = 1) {
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${alpha})`;
}

function mixColor(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return {
    r: lerp(ca.r, cb.r, t),
    g: lerp(ca.g, cb.g, t),
    b: lerp(ca.b, cb.b, t),
  };
}

function mixHex(a, b, t) {
  return rgbToCss(mixColor(a, b, t));
}

function addColorShift(color, amount, warmth = 0) {
  const base =
    typeof color === "string"
      ? hexToRgb(color)
      : color;
  const { r, g, b } = base;
  const adjusted = {
    r: clamp(r + 255 * amount + 90 * warmth, 0, 255),
    g: clamp(g + 255 * amount + 35 * warmth, 0, 255),
    b: clamp(b + 255 * amount - 70 * warmth, 0, 255),
  };
  return rgbToCss(adjusted);
}

function currentHourFraction(date = new Date()) {
  return (
    date.getHours() +
    date.getMinutes() / 60 +
    date.getSeconds() / 3600 +
    date.getMilliseconds() / 3600000
  );
}

function getSegmentPair(hour) {
  const current =
    TIME_SEGMENTS.find((segment) => hour >= segment.start && hour < segment.end) ||
    TIME_SEGMENTS[TIME_SEGMENTS.length - 1];
  const currentIndex = TIME_SEGMENTS.indexOf(current);
  const next = TIME_SEGMENTS[(currentIndex + 1) % TIME_SEGMENTS.length];
  const span = current.end - current.start || 1;
  const rawT = current === TIME_SEGMENTS[TIME_SEGMENTS.length - 1]
    ? (hour - current.start) / (24 - current.start)
    : (hour - current.start) / span;
  return { current, next, t: clamp(rawT, 0, 1) };
}

function inferCondition(text = "") {
  if (!text) return "unknown";
  if (/雷|暴雨|阵雨|小雨|中雨|大雨|雨夹雪|雨/.test(text)) return "rain";
  if (/雪|冰粒/.test(text)) return "snow";
  if (/雾|霾|沙|浮尘/.test(text)) return "fog";
  if (/阴/.test(text)) return "overcast";
  if (/多云|少云/.test(text)) return "cloudy";
  if (/晴/.test(text)) return "sunny";
  return "unknown";
}

function inferTemperatureBand(tempValue) {
  const temp = Number(tempValue);
  if (Number.isNaN(temp)) return "mild";
  if (temp <= 5) return "cold";
  if (temp >= 28) return "hot";
  return "mild";
}

function inferWindLevel(windValue) {
  const speed = Number.parseFloat(String(windValue || "").replace(/[^\d.]/g, ""));
  if (Number.isNaN(speed)) return "light";
  if (speed >= 6) return "strong";
  if (speed >= 3) return "medium";
  return "light";
}

function normalizeWeather(payload) {
  const raw = payload?.weatherinfo || payload || {};
  const weatherText = raw.weather || raw.weatherstate || raw.WSECN || raw.weatherText || "";
  const rainValue = Number(raw.rain);
  const fallbackCondition = !Number.isNaN(rainValue) && rainValue > 0 ? "rain" : "cloudy";
  return {
    condition: weatherText ? inferCondition(weatherText) : fallbackCondition,
    temperatureBand: inferTemperatureBand(raw.temp),
    windLevel: inferWindLevel(raw.WS),
    raw,
  };
}

async function fetchWeather() {
  try {
    const response = await fetch(WEATHER_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`weather status ${response.status}`);
    const data = await response.json();
    state.weather = normalizeWeather(data);
    localStorage.setItem(WEATHER_STORAGE_KEY, JSON.stringify(state.weather));
  } catch (error) {
    console.warn("Weather fetch failed, fallback to time-only sky.", error);
    try {
      const cached = localStorage.getItem(WEATHER_STORAGE_KEY);
      if (cached) {
        state.weather = JSON.parse(cached);
      }
    } catch (storageError) {
      console.warn("Reading cached weather failed.", storageError);
    }
  }
}

function getWeatherPreset(condition) {
  return WEATHER_PRESETS[condition] || WEATHER_PRESETS.unknown;
}

function getTemperatureWarmth(temperatureBand) {
  if (temperatureBand === "hot") return 0.06;
  if (temperatureBand === "cold") return -0.05;
  return 0;
}

function getWindMultiplier(windLevel) {
  if (windLevel === "strong") return 1.18;
  if (windLevel === "medium") return 1.08;
  return 1;
}

function computeScene(now = new Date()) {
  const hour = currentHourFraction(now);
  const { current, next, t } = getSegmentPair(hour);
  const weatherPreset = getWeatherPreset(state.weather.condition);
  const warmthShift = getTemperatureWarmth(state.weather.temperatureBand);
  const segmentWarmth = lerp(current.warmth, next.warmth, t) + warmthShift;
  const topBase = mixColor(current.top, next.top, t);
  const midBase = mixColor(current.mid, next.mid, t);
  const bottomBase = mixColor(current.bottom, next.bottom, t);

  const topColor = addColorShift(topBase, weatherPreset.brightness, segmentWarmth);
  const midColor = addColorShift(midBase, weatherPreset.brightness * 0.65, segmentWarmth * 0.55);
  const bottomColor = addColorShift(bottomBase, weatherPreset.brightness * 0.45, segmentWarmth * 0.35);

  const cloudAlpha = clamp(lerp(current.cloudAlpha, next.cloudAlpha, t) + weatherPreset.cloudBoost, 0.08, 0.48);
  const mist = clamp(lerp(current.mist, next.mist, t) + weatherPreset.mistBoost, 0.04, 0.54);
  const stars = clamp(lerp(current.stars, next.stars, t) - weatherPreset.starsPenalty, 0, 1);
  const orbOpacity = clamp(lerp(current.orbOpacity, next.orbOpacity, t) - weatherPreset.veilOpacity * 0.45, 0.16, 0.98);
  const orbSize = lerp(current.orbSize, next.orbSize, t);
  const arcProgress = ((hour + 6) % 24) / 24;
  const celestialX = 0.15 + 0.7 * arcProgress;
  const celestialY = 0.68 - Math.sin(arcProgress * Math.PI) * (0.52 - lerp(current.sunHeight, next.sunHeight, t));
  const isNight = hour < 5.5 || hour >= 19.5;
  const orbColor = isNight ? "rgba(230, 238, 255, 0.92)" : segmentWarmth > 0.3 ? "rgba(255, 206, 142, 0.95)" : "rgba(255, 243, 205, 0.95)";

  return {
    topColor,
    midColor,
    bottomColor,
    cloudAlpha,
    mist,
    stars,
    orbOpacity,
    orbSize,
    orbX: celestialX,
    orbY: clamp(celestialY, 0.1, 0.82),
    orbColor,
    precipitation: weatherPreset.precipitation,
    precipitationDensity: weatherPreset.precipitationDensity,
    horizonGlow: lerp(current.horizonGlow, next.horizonGlow, t),
    windMultiplier: getWindMultiplier(state.weather.windLevel),
    veilOpacity: weatherPreset.veilOpacity,
    isNight,
  };
}

function setCssVar(name, value) {
  document.documentElement.style.setProperty(name, value);
}

function renderDom(scene) {
  setCssVar("--top-color", scene.topColor);
  setCssVar("--mid-color", scene.midColor);
  setCssVar("--bottom-color", scene.bottomColor);
  setCssVar("--haze-color", `rgba(255,255,255,${(scene.mist * 0.7).toFixed(3)})`);
  setCssVar("--orb-color", scene.orbColor);
  setCssVar("--orb-size", `${scene.orbSize}px`);
  setCssVar("--orb-x", `${(scene.orbX * 100).toFixed(2)}%`);
  setCssVar("--orb-y", `${(scene.orbY * 100).toFixed(2)}%`);
  setCssVar("--clock-opacity", scene.isNight ? "0.78" : "0.68");

  skyGradientEl.style.background = `
    radial-gradient(circle at 50% 120%, rgba(255,255,255,${scene.horizonGlow.toFixed(3)}), transparent 30%),
    linear-gradient(180deg, ${scene.topColor} 0%, ${scene.midColor} 50%, ${scene.bottomColor} 100%)
  `;
  sunMoonEl.style.opacity = scene.orbOpacity.toFixed(3);
  sunMoonEl.style.boxShadow = scene.isNight
    ? "0 0 40px rgba(205,215,255,0.22), 0 0 110px rgba(205,215,255,0.1)"
    : "0 0 60px rgba(255,244,214,0.3), 0 0 140px rgba(255,210,140,0.14)";

  cloudsBackEl.style.opacity = clamp(scene.cloudAlpha + 0.1, 0.1, 0.6).toFixed(3);
  cloudsFrontEl.style.opacity = clamp(scene.cloudAlpha - 0.02, 0.08, 0.42).toFixed(3);
  const speed = scene.windMultiplier;
  setCssVar("--cloud-back-duration", `${(180 / speed).toFixed(1)}s`);
  setCssVar("--cloud-front-duration", `${(130 / speed).toFixed(1)}s`);
  mistLayerEl.style.opacity = scene.mist.toFixed(3);
  mistLayerEl.style.background = `
    radial-gradient(circle at 50% 90%, rgba(255,255,255,${(scene.mist * 0.8).toFixed(3)}), transparent 45%),
    radial-gradient(circle at 18% 84%, rgba(255,255,255,${(scene.mist * 0.45).toFixed(3)}), transparent 34%),
    radial-gradient(circle at 82% 80%, rgba(255,255,255,${(scene.mist * 0.36).toFixed(3)}), transparent 36%)
  `;

  if (!SHOW_CLOCK) {
    clockEl.style.display = "none";
  }
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
  const width = Math.floor(window.innerWidth * dpr);
  const height = Math.floor(window.innerHeight * dpr);
  canvas.width = width;
  canvas.height = height;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  buildParticles();
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function buildParticles() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const starCount = Math.max(28, Math.floor((width * height) / 38000));
  const rainCount = Math.max(54, Math.floor((width * height) / 24000));
  const snowCount = Math.max(36, Math.floor((width * height) / 30000));

  state.particles.stars = Array.from({ length: starCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height * 0.72,
    radius: randomBetween(0.4, 1.8),
    alpha: randomBetween(0.2, 1),
    twinkle: randomBetween(0.4, 1.6),
  }));

  state.particles.rain = Array.from({ length: rainCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    length: randomBetween(12, 26),
    speed: randomBetween(460, 780),
    drift: randomBetween(-18, 16),
    alpha: randomBetween(0.16, 0.36),
  }));

  state.particles.snow = Array.from({ length: snowCount }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: randomBetween(0.8, 2.4),
    speed: randomBetween(12, 42),
    drift: randomBetween(-14, 14),
    alpha: randomBetween(0.24, 0.62),
  }));
}

function updateClock(now = new Date()) {
  if (!SHOW_CLOCK) return;
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const formatted = `${hours}:${minutes}`;
  if (formatted !== state.lastClockValue) {
    clockEl.textContent = formatted;
    state.lastClockValue = formatted;
  }
}

function drawStars(scene, nowMs) {
  if (scene.stars <= 0.01) return;
  for (const star of state.particles.stars) {
    const pulse = 0.65 + Math.sin(nowMs * 0.001 * star.twinkle + star.x * 0.01) * 0.35;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${(star.alpha * pulse * scene.stars).toFixed(3)})`;
    ctx.fill();
  }
}

function drawRain(scene, deltaSeconds) {
  if (scene.precipitation !== "rain") return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const activeCount = Math.floor(state.particles.rain.length * scene.precipitationDensity);
  for (let i = 0; i < activeCount; i += 1) {
    const drop = state.particles.rain[i];
    drop.y += drop.speed * deltaSeconds;
    drop.x += drop.drift * deltaSeconds;
    if (drop.y > height + 20 || drop.x < -20 || drop.x > width + 20) {
      drop.y = -30;
      drop.x = Math.random() * width;
    }
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x + drop.drift * 0.08, drop.y + drop.length);
    ctx.strokeStyle = `rgba(210,225,255,${drop.alpha})`;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
}

function drawSnow(scene, deltaSeconds, nowMs) {
  if (scene.precipitation !== "snow") return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const activeCount = Math.floor(state.particles.snow.length * scene.precipitationDensity);
  for (let i = 0; i < activeCount; i += 1) {
    const flake = state.particles.snow[i];
    flake.y += flake.speed * deltaSeconds;
    flake.x += Math.sin(nowMs * 0.0006 + flake.drift) * 10 * deltaSeconds + flake.drift * 0.12 * deltaSeconds;
    if (flake.y > height + 10) {
      flake.y = -10;
      flake.x = Math.random() * width;
    }
    if (flake.x < -10) flake.x = width + 10;
    if (flake.x > width + 10) flake.x = -10;
    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(245,248,255,${flake.alpha})`;
    ctx.fill();
  }
}

function drawVeil(scene) {
  if (scene.veilOpacity <= 0.01) return;
  const gradient = ctx.createLinearGradient(0, 0, 0, window.innerHeight);
  gradient.addColorStop(0, `rgba(255,255,255,${(scene.veilOpacity * 0.12).toFixed(3)})`);
  gradient.addColorStop(1, `rgba(255,255,255,${(scene.veilOpacity * 0.3).toFixed(3)})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
}

function renderEffects(timestamp) {
  const deltaSeconds = state.lastFrameTime ? Math.min((timestamp - state.lastFrameTime) / 1000, 0.05) : 0.016;
  state.lastFrameTime = timestamp;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  const scene = computeScene();
  state.scene = scene;
  renderDom(scene);
  updateClock();

  if (!REDUCED_MOTION) {
    drawStars(scene, timestamp);
    drawRain(scene, deltaSeconds);
    drawSnow(scene, deltaSeconds, timestamp);
  } else {
    drawStars(scene, 0);
  }
  drawVeil(scene);

  requestAnimationFrame(renderEffects);
}

function startWeatherLoop() {
  fetchWeather();
  window.setInterval(fetchWeather, WEATHER_REFRESH_MS);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
startWeatherLoop();
updateClock();
requestAnimationFrame(renderEffects);
