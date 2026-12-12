WEATHER DASHBOARD — OPENWEATHER SETUP

1. Download/extract this folder.
2. Open index.html in your browser (or use VS Code Live Server).
3. The supplied API key is configured in config.js, so the app should not prompt for it on every launch.
4. Open index.html or use VS Code Live Server, then search for a city.
5. If the key is rejected, check activation at https://home.openweathermap.org/api_keys; new keys may take time to activate.

The dashboard fetches live current weather from OpenWeather and displays temperature,
humidity, wind speed, pressure, condition, sunrise, sunset, feels-like temperature and visibility.
The original HTML/CSS design and cursor-particle animation are preserved.

IMPORTANT SECURITY NOTE:
The API key in config.js is visible to anyone who receives this ZIP or inspects the page. It has
also been shared in chat/screenshots, so regenerate it in OpenWeather and replace the value in
config.js after testing. For public deployment, proxy requests through a backend/serverless function
and store the key as a server-side environment variable.
