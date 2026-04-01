const cityInput = document.getElementById('city_input');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const currentWeatherCard = document.querySelector('.weather-left .card');
const forecastWrapper = document.querySelectorAll('.weather-left .card')[1].querySelector('.forecast-items');
const humidityEl = document.getElementById('humidityval');
const pressureEl = document.getElementById('pressureval');
const visibilityEl = document.getElementById('visibilityval');
const windSpeedEl = document.getElementById('windSpeedval');
const feelsEl = document.getElementById('feelsval');
const hourlyForecastWrapper = document.querySelector('.hourly-forecast');
const api_key = '60b2150c398a864e55f91b96e8d59a47';
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function updateCurrentWeather(data, name, country) {
  const date = new Date();
  const tempC = (data.main.temp - 273.15).toFixed(1);
  const feels = (data.main.feels_like - 273.15).toFixed(1);
  currentWeatherCard.innerHTML = `
    <div class="current-weather">
      <div class="details">
        <p>Now</p>
        <h2>${tempC}°C</h2>
        <p>${data.weather[0].description}</p>
        <div class="weather-icon">
          <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" alt="Weather icon" />
        </div>
      </div>
      <hr />
      <div class="card-footer">
        <p><i class="fa-light fa-calendar"></i> ${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}</p>
        <p><i class="fa-light fa-location-dot"></i> ${name}, ${country}</p>
      </div>
    </div>
  `;

  humidityEl.innerText = `${data.main.humidity}%`;
  pressureEl.innerText = `${data.main.pressure} hPa`;
  visibilityEl.innerText = `${(data.visibility / 1000).toFixed(1)} km`;
  windSpeedEl.innerText = `${data.wind.speed} m/s`;
  feelsEl.innerText = `${feels}°C`;
  const sunriseTime = new Date(data.sys.sunrise * 1000);
  const sunsetTime = new Date(data.sys.sunset * 1000);
  document.querySelector('.fa-sunrise').parentElement.nextElementSibling.querySelector('h2').innerText = sunriseTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  document.querySelector('.fa-sunset').parentElement.nextElementSibling.querySelector('h2').innerText = sunsetTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function updateForecast(data) {
  forecastWrapper.innerHTML = '';
  const uniqueDays = [];
  const forecasts = data.list.filter(item => {
    const date = new Date(item.dt_txt);
    const day = date.getDate();
    if (!uniqueDays.includes(day)) {
      uniqueDays.push(day);
      return true;
    }
    return false;
  }).slice(1, 6);

  forecasts.forEach(forecast => {
    const date = new Date(forecast.dt_txt);
    forecastWrapper.innerHTML += `
      <div class="forecast-item">
        <img src="https://openweathermap.org/img/wn/${forecast.weather[0].icon}.png" alt="Forecast icon">
        <span>${(forecast.main.temp - 273.15).toFixed(1)}°C</span>
        <p>${date.getDate()} ${months[date.getMonth()]}</p>
        <p>${days[date.getDay()]}</p>
      </div>
    `;
  });
}

function updateHourlyForecast(data) {
  hourlyForecastWrapper.innerHTML = '';
  const today = new Date().getDate();
  const todayHours = data.list.filter(item => new Date(item.dt_txt).getDate() === today).slice(0, 8);
  todayHours.forEach(hourData => {
    const time = new Date(hourData.dt_txt).getHours();
    const label = time === 0 ? '12 AM' : time < 12 ? `${time} AM` : `${time - 12} PM`;
    hourlyForecastWrapper.innerHTML += `
      <div class="card">
        <p>${label}</p>
        <img src="https://openweathermap.org/img/wn/${hourData.weather[0].icon}.png" alt="Weather icon">
        <p>${(hourData.main.temp - 273.15).toFixed(1)}°C</p>
      </div>
    `;
  });
}

function updateAirQuality(lat, lon) {
  const aqiURL = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${api_key}`;
  fetch(aqiURL)
    .then(res => res.json())
    .then(data => {
      const aqiIndex = data.list[0].main.aqi;
      const aqiMap = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
      const pollutants = data.list[0].components;
      document.querySelector('.air-index').innerText = aqiMap[aqiIndex - 1];
      document.querySelectorAll('.air-indices .item').forEach(el => {
        const key = el.querySelector('p').innerText;
        if (pollutants[key.toLowerCase()]) {
          el.querySelector('h2').innerText = pollutants[key.toLowerCase()];
        }
      });
    })
    .catch(() => alert("Failed to fetch Air Quality Index"));
}

function getWeatherDetails(name, lat, lon, country) {
  const currentURL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${api_key}`;
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${api_key}`;
  fetch(currentURL)
    .then(res => res.json())
    .then(data => updateCurrentWeather(data, name, country))
    .catch(() => alert("Failed to fetch current weather"));
  fetch(forecastURL)
    .then(res => res.json())
    .then(data => {
      updateForecast(data);
      updateHourlyForecast(data);
    })
    .catch(() => alert("Failed to fetch forecast"));
  updateAirQuality(lat, lon);
}
function getCityCoordinates(city) {
  const geoURL = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${api_key}`;
  fetch(geoURL)
    .then(res => res.json())
    .then(data => {
      if (!data[0]) return alert("City not found!");
      const { name, lat, lon, country } = data[0];
      getWeatherDetails(name, lat, lon, country);
    })
    .catch(() => alert("Failed to fetch coordinates"));
}
function getCurrentLocationWeather() {
  if (!navigator.geolocation) return alert("Geolocation not supported");
  navigator.geolocation.getCurrentPosition(
    position => {
      const { latitude, longitude } = position.coords;
      const reverseGeoURL = `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${api_key}`;
      fetch(reverseGeoURL)
        .then(res => res.json())
        .then(data => {
          const { name, country } = data[0];
          getWeatherDetails(name, latitude, longitude, country);
        })
        .catch(() => alert("Failed to reverse geocode"));
    },
    () => alert("Location access denied")
  );
}
searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (!city) return alert("Please enter a city name");
  getCityCoordinates(city);
  cityInput.value = '';
});
locationBtn.addEventListener('click', getCurrentLocationWeather);
window.addEventListener('load', getCurrentLocationWeather);


