const apiKey = "YOUR_API_KEY"; // Replace with your OpenWeatherMap API key

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const historyDiv = document.getElementById("history");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weatherDescription");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const weatherIcon = document.getElementById("weatherIcon");
const weatherCard = document.getElementById("weatherCard");
const forecastDiv = document.getElementById("forecast");

let searchHistory = JSON.parse(localStorage.getItem("weatherHistory")) || [];

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city === "") return;
  getWeather(city);
});

// Load history on page load
document.addEventListener("DOMContentLoaded", () => {
  renderHistory();
});

// Fetch current weather
async function getWeather(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );

    if (!res.ok) throw new Error("City not found");

    const data = await res.json();

    cityName.textContent = data.name;
    temperature.textContent = `${data.main.temp}°C`;
    weatherDescription.textContent = data.weather[0].description;
    humidity.textContent = `Humidity: ${data.main.humidity}%`;
    windSpeed.textContent = `Wind Speed: ${data.wind.speed} m/s`;
    weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    weatherCard.style.display = "block";

    saveToHistory(city);
    getForecast(city);
  } catch (err) {
    alert("Could not fetch weather. Please check the city name.");
    weatherCard.style.display = "none";
  }
}

// Fetch 5-day forecast
async function getForecast(city) {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
    );

    if (!res.ok) throw new Error("Forecast not available");

    const data = await res.json();
    displayForecast(data.list);
  } catch (err) {
    console.error(err);
  }
}

// Display forecast cards
function displayForecast(list) {
  forecastDiv.innerHTML = "";
  const dailyData = list.filter(item => item.dt_txt.includes("12:00:00"));

  dailyData.forEach(day => {
    const date = new Date(day.dt_txt).toLocaleDateString();
    const card = document.createElement("div");
    card.className = "col-md-2 col-sm-4 col-6";
    card.innerHTML = `
      <div class="card text-center shadow-sm">
        <div class="card-body p-2">
          <h6>${date}</h6>
          <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" width="50">
          <p class="mb-1">${day.main.temp}°C</p>
          <small>${day.weather[0].description}</small>
        </div>
      </div>
    `;
    forecastDiv.appendChild(card);
  });
}

// Save to search history
function saveToHistory(city) {
  if (!searchHistory.includes(city)) {
    searchHistory.push(city);
    localStorage.setItem("weatherHistory", JSON.stringify(searchHistory));
    renderHistory();
  }
}

// Render history buttons
function renderHistory() {
  historyDiv.innerHTML = "";
  searchHistory.forEach(city => {
    const btn = document.createElement("button");
    btn.className = "btn btn-outline-secondary m-1";
    btn.textContent = city;
    btn.addEventListener("click", () => getWeather(city));
    historyDiv.appendChild(btn);
  });
}
