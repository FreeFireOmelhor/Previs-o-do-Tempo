const apiKey = "047d908c8e486447a52e9344fb8b17d4";
const weatherDiv = document.getElementById("weather");
const historyDiv = document.getElementById("history");

function saveToHistory(city) {
  let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];
  
  history = history.filter(c => c.toLowerCase() !== city.toLowerCase());
  history.unshift(city);
  
  if (history.length > 5) history.pop();
  
  localStorage.setItem("weatherHistory", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];
  historyDiv.innerHTML = "<h3>Últimas Pesquisas:</h3>";
  
  history.forEach(city => {
    const btn = document.createElement("button");
    btn.textContent = city;
    btn.onclick = () => fetchWeather(city);
    historyDiv.appendChild(btn);
  });
}

async function fetchWeather(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=pt_br`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.cod !== 200) {
      weatherDiv.innerHTML = "❌ Cidade não encontrada.";
      return;
    }

    displayWeather(data);
    saveToHistory(city);
  } catch (error) {
    weatherDiv.innerHTML = "⚠️ Erro ao buscar dados.";
  }
}

function displayWeather(data) {
  weatherDiv.innerHTML = `
    <h2>${data.name}, ${data.sys.country}</h2>
    <p>🌡️ Temperatura: <b>${data.main.temp}°C</b></p>
    <p>🤒 Sensação térmica: ${data.main.feels_like}°C</p>
    <p>💧 Umidade: ${data.main.humidity}%</p>
    <p>🌥️ Clima: ${data.weather[0].description}</p>
  `;
}

function searchCity() {
  const city = document.getElementById("cityInput").value;
  if (city) fetchWeather(city);
}

function getLocationWeather() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=pt_br`;
      
      const response = await fetch(url);
      const data = await response.json();
      displayWeather(data);
      saveToHistory(data.name);
    });
  } else {
    alert("Geolocalização não suportada.");
  }
}

window.onload = () => {
  renderHistory();
  
  let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];
  if (history.length > 0) fetchWeather(history[0]);
};