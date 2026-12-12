// ---------- OPENWEATHER INTEGRATION ----------
// 1. Create an API key at https://openweathermap.org/api
// 2. Add it to config.js (keep your key private; browser keys are visible to visitors).
// For a public production deployment, proxy requests through a backend/serverless function.
// The app can read a key from config.js or ask for one on first use.
// For public deployment, move API requests to a backend to protect the key.
let apiKey = window.OPENWEATHER_API_KEY || localStorage.getItem("openweather_api_key") || "";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const statusEl = document.getElementById("apiStatus");

const cityNameEl = document.getElementById("cityName");
const tempEl = document.getElementById("temp");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const pressureEl = document.getElementById("pressure");
const bigTempEl = document.getElementById("bigTemp");
const conditionTextEl = document.getElementById("conditionText");
const weatherIconEl = document.getElementById("weatherIcon");
const sunriseEl = document.getElementById("sunrise");
const sunsetEl = document.getElementById("sunset");
const feelsLikeEl = document.getElementById("feelsLike");
const visibilityEl = document.getElementById("visibility");

async function fetchWeather(city) {
    const query = city.trim();
    if (!query) {
        showStatus("Please enter a city name.", "error");
        cityInput.focus();
        return;
    }
    if (!apiKey || apiKey === "YOUR_API_KEY_HERE" || apiKey === "PASTE_YOUR_OPENWEATHER_API_KEY_HERE") {
        const enteredKey = window.prompt("Enter your OpenWeather API key (get one at https://home.openweathermap.org/api_keys):");
        if (!enteredKey || !enteredKey.trim()) {
            showStatus("An OpenWeather API key is required to load live weather.", "error");
            return;
        }
        apiKey = enteredKey.trim();
        localStorage.setItem("openweather_api_key", apiKey);
    }

    setLoading(true);
    showStatus(`Fetching live weather for ${query}…`);

    const url = new URL("https://api.openweathermap.org/data/2.5/weather");
    url.searchParams.set("q", query);
    url.searchParams.set("appid", apiKey);
    url.searchParams.set("units", "metric");

    try {
        const response = await fetch(url.toString());
        const data = await response.json().catch(() => ({}));

        if (!response.ok || Number(data.cod) !== 200) {
            if (Number(data.cod) === 404) {
                throw new Error(`Couldn't find “${query}”. Check the spelling and try again.`);
            }
            if (Number(data.cod) === 401) {
                localStorage.removeItem("openweather_api_key");
                apiKey = window.OPENWEATHER_API_KEY || "";
                throw new Error("OpenWeather rejected that API key. Check that it is correct and activated, then search again to enter it again.");
            }
            throw new Error(data.message || `Weather request failed (${response.status}). Please try again.`);
        }

        updateUI(data);
        showStatus(`Live weather updated for ${data.name}.`, "success");
    } catch (error) {
        showStatus(error.message || "Couldn't load weather. Check your connection and try again.", "error");
    } finally {
        setLoading(false);
    }
}

function updateUI(data) {
    const { name, timezone = 0 } = data;
    const { temp, humidity, pressure, feels_like } = data.main;
    const windSpeedKmh = (Number(data.wind?.speed || 0) * 3.6).toFixed(1);
    const visibility = Number(data.visibility || 0);
    const { sunrise, sunset } = data.sys;
    const weather = data.weather?.[0] || { main: "Unknown", description: "Weather unavailable" };

    cityNameEl.textContent = name;
    tempEl.textContent = `${Math.round(temp)}°C`;
    humidityEl.textContent = `${humidity}%`;
    windEl.textContent = `${windSpeedKmh} km/h`;
    pressureEl.textContent = `${pressure} hPa`;
    bigTempEl.textContent = `${Math.round(temp)}°C`;
    conditionTextEl.textContent = weather.description;
    weatherIconEl.textContent = getWeatherIcon(weather.main);
    sunriseEl.textContent = formatCityTime(sunrise, timezone);
    sunsetEl.textContent = formatCityTime(sunset, timezone);
    feelsLikeEl.textContent = `${Math.round(feels_like)}°C`;
    visibilityEl.textContent = `${(visibility / 1000).toFixed(1)} km`;
}

function formatCityTime(unixSeconds, timezoneOffsetSeconds = 0) {
    // OpenWeather provides a UTC timestamp and the city's UTC offset.
    const cityDate = new Date((unixSeconds + timezoneOffsetSeconds) * 1000);
    return `${String(cityDate.getUTCHours()).padStart(2, "0")}:${String(cityDate.getUTCMinutes()).padStart(2, "0")}`;
}

function getWeatherIcon(main) {
    switch ((main || "").toLowerCase()) {
        case "clear": return "☀️";
        case "clouds": return "☁️";
        case "rain": return "🌧️";
        case "drizzle": return "🌦️";
        case "thunderstorm": return "⛈️";
        case "snow": return "❄️";
        case "mist":
        case "smoke":
        case "haze":
        case "dust":
        case "fog":
        case "sand":
        case "ash": return "🌫️";
        case "squall": return "💨";
        case "tornado": return "🌪️";
        default: return "🌡️";
    }
}

function showStatus(message, type = "") {
    statusEl.textContent = message;
    statusEl.className = `api-status${type ? ` ${type}` : ""}`;
}

function setLoading(isLoading) {
    searchBtn.disabled = isLoading;
    searchBtn.textContent = isLoading ? "Loading…" : "Search";
    cityInput.setAttribute("aria-busy", String(isLoading));
}

searchBtn.addEventListener("click", () => fetchWeather(cityInput.value));
cityInput.addEventListener("keydown", event => {
    if (event.key === "Enter") fetchWeather(cityInput.value);
});

// ---------- CURSOR PARTICLES (original visual feature preserved) ----------
const canvas = document.getElementById("cursorCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

let particles = [];
class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 4 + 2;
        this.speedX = (Math.random() - 0.5) * 1.2;
        this.speedY = (Math.random() - 0.5) * 1.2;
        this.alpha = 1;
        this.decay = Math.random() * 0.005 + 0.002;
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.alpha -= this.decay;
    }
    draw() {
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter(particle => particle.alpha > 0);
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });
    requestAnimationFrame(animate);
}
animate();
window.addEventListener("mousemove", event => {
    for (let i = 0; i < 3; i++) particles.push(new Particle(event.clientX, event.clientY));
});
