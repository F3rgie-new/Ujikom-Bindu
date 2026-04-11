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
    document.getElementById("temp").innerText = `${temperature}°`;
    document.getElementById("status").innerHTML = `<i class="bi ${weather.icon}"></i>`;
    document.getElementById("statusText").innerText = `${weather.text}`;
    document.getElementById("wind").innerText = `${windspeed}`;
    document.getElementById("humidity").innerText = `${humidity}`;
    document.getElementById("uv").innerText = `${uv}`;
}

function getWeatherInfo(code) {
    if (code === 0) return { icon: "bi-brightness-high-fill", text: "Cerah" };
    if (code <= 3) return { icon: "bi-cloud", text: "Berawan" };
    if (code <= 48) return { icon: "bi-cloud-fog2-fill", text: "Kabut" };
    if (code <= 67) return { icon: "bi-cloud-drizzle", text: "Gerimis" };
    if (code <= 82) return { icon: "bi-cloud-rain", text: "Hujan" };
    if (code >= 95) return { icon: "bi-cloud-lightning", text: "Badai" };

    return { icon: "bi-question-circle", text: "Tidak diketahui" };
}
getWeather();