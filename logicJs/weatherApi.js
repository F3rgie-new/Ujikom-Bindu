async function getWeather() {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=-6.9&longitude=107.6&current_weather=true&hourly=relativehumidity_2m,uv_index,rain";

    const res = await fetch(url);
    const data = await res.json();

    const current = data.current_weather;

    const weatherCode = current.weathercode;
    const temperature = current.temperature;
    const windspeed = current.windspeed;

    // Ambil data tambahan dari hourly (ambil index pertama)
    const humidity = data.hourly.relativehumidity_2m[0];
    const uv = data.hourly.uv_index[0];

    const weather = getWeatherInfo(weatherCode);

    // Inject ke UI
    document.getElementById("temp").innerText = `🌡️ ${temperature}°C`;
    document.getElementById("status").innerText = `${weather.icon} ${weather.text}`;
    document.getElementById("wind").innerText = `💨 Angin: ${windspeed} km/h`;
    document.getElementById("humidity").innerText = `💧 Humidity: ${humidity}%`;
    document.getElementById("uv").innerText = `☀️ UV Index: ${uv}`;
}

function getWeatherInfo(code) {
    if (code === 0) return { text: "Cerah", icon: "☀️" };
    if (code <= 3) return { text: "Berawan", icon: "☁️" };
    if (code <= 48) return { text: "Berkabut", icon: "🌫️" };
    if (code <= 67) return { text: "Gerimis", icon: "🌦️" };
    if (code <= 77) return { text: "Salju", icon: "❄️" };
    if (code <= 82) return { text: "Hujan", icon: "🌧️" };
    if (code >= 95) return { text: "Badai", icon: "⛈️" };

    return { text: "Tidak diketahui", icon: "❓" };
}

getWeather();