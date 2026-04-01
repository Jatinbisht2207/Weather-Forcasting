const API_KEY = "YOUR_API_KEY";
const cityInput = document.getElementById("city_input");
const searchBtn = document.getElementById("searchBtn");
const weatherDisplay = document.getElementById("weather_info");

async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );
    if (!res.ok) throw new Error("City not found");
    const data = await res.json();

    weatherDisplay.innerHTML = `
      <h2>${data.name}, ${data.sys.country}</h2>
      <p>🌡 ${data.main.temp}°C</p>
      <p>💧 Humidity: ${data.main.humidity}%</p>
      <p>💨 Wind: ${data.wind.speed} m/s</p>
    `;
  } catch (error) {
    weatherDisplay.innerHTML = `<p class="error">${error.message}</p>`;
  }
}

searchBtn.addEventListener("click", () => {
  if (cityInput.value.trim() !== "") {
    getWeather(cityInput.value.trim());
  }
});
