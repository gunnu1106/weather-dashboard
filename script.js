'use strict';

// =============================================
// WeatherAPI Class - Handles all API calls
// =============================================
class WeatherAPI {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://api.openweathermap.org/data/2.5';
    this.geoUrl = 'https://api.openweathermap.org/geo/1.0';
  }

  async getCoords(city) {
    const res = await fetch(`${this.geoUrl}/direct?q=${encodeURIComponent(city)}&limit=1&appid=${this.apiKey}`);
    if (!res.ok) throw new Error('City not found');
    const data = await res.json();
    if (!data.length) throw new Error(`City "${city}" not found`);
    return { lat: data[0].lat, lon: data[0].lon, country: data[0].country };
  }

  async getCurrentWeather(lat, lon) {
    const res = await fetch(`${this.baseUrl}/weather?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`);
    if (!res.ok) throw new Error('Failed to fetch weather');
    return res.json();
  }

  async getForecast(lat, lon) {
    const res = await fetch(`${this.baseUrl}/forecast?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`);
    if (!res.ok) throw new Error('Failed to fetch forecast');
    return res.json();
  }
}

// =============================================
// WeatherUI Class - Handles all DOM updates
// =============================================
class WeatherUI {
  constructor() {
    this.chart = null;
  }

  getWeatherEmoji(code) {
    if (code >= 200 && code < 300) return '⛈️';
    if (code >= 300 && code < 400) return '🌧️';
    if (code >= 500 && code < 600) return '🌧️';
    if (code >= 600 && code < 700) return '❄️';
    if (code >= 700 && code < 800) return '🌫️';
    if (code === 800) return '☀️';
    if (code === 801) return '🌤️';
    if (code <= 804) return '☁️';
    return '🌡️';
  }

  getDayName(timestamp) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[new Date(timestamp * 1000).getDay()];
  }

  formatDateTime() {
    return new Date().toLocaleDateString('en-IN', {
      weekday: 'long', day: 'numeric', month: 'long',
      year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  }

  renderCurrent(data, country) {
    document.getElementById('cityName').textContent = data.name;
    document.getElementById('countryName').textContent = `${country} • ${data.sys.country}`;
    document.getElementById('tempBig').textContent = `${Math.round(data.main.temp)}°C`;
    document.getElementById('feelsLike').textContent = `Feels like ${Math.round(data.main.feels_like)}°C`;
    document.getElementById('weatherDesc').textContent = data.weather[0].description;
    document.getElementById('weatherIcon').textContent = this.getWeatherEmoji(data.weather[0].id);
    document.getElementById('dateTime').textContent = this.formatDateTime();
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    document.getElementById('tempMax').textContent = `${Math.round(data.main.temp_max)}°C`;
    document.getElementById('tempMin').textContent = `${Math.round(data.main.temp_min)}°C`;
    document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
  }

  renderForecast(forecastData) {
    // Get one entry per day (noon time preferred)
    const daily = {};
    forecastData.list.forEach(item => {
      const day = new Date(item.dt * 1000).toDateString();
      if (!daily[day]) daily[day] = item;
    });

    const days = Object.values(daily).slice(0, 5);
    document.getElementById('forecastRow').innerHTML = days.map(day => `
      <div class="forecast-day">
        <div class="fc-day">${this.getDayName(day.dt)}</div>
        <div class="fc-icon">${this.getWeatherEmoji(day.weather[0].id)}</div>
        <div class="fc-high">${Math.round(day.main.temp_max)}°C</div>
        <div class="fc-low">${Math.round(day.main.temp_min)}°C</div>
        <div class="fc-desc">${day.weather[0].main}</div>
      </div>
    `).join('');
  }

  renderChart(forecastData) {
    const hourly = forecastData.list.slice(0, 8);
    const labels = hourly.map(h => new Date(h.dt * 1000).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    const temps = hourly.map(h => Math.round(h.main.temp));

    if (this.chart) this.chart.destroy();

    const ctx = document.getElementById('tempChart').getContext('2d');
    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Temperature (°C)',
          data: temps,
          borderColor: '#3b9dff',
          backgroundColor: 'rgba(59,157,255,0.1)',
          borderWidth: 2.5,
          pointBackgroundColor: '#3b9dff',
          pointRadius: 5,
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: '#6b7280' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#6b7280', callback: v => v + '°C' }, grid: { color: 'rgba(255,255,255,0.05)' } }
        }
      }
    });
  }

  showLoading(show) {
    document.getElementById('loadingState').style.display = show ? 'block' : 'none';
    document.getElementById('weatherMain').style.display = show ? 'none' : 'none';
    document.getElementById('defaultState').style.display = show ? 'none' : 'none';
  }

  showWeather() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('weatherMain').style.display = 'block';
    document.getElementById('defaultState').style.display = 'none';
  }

  showError(msg) {
    const el = document.getElementById('errorMsg');
    el.textContent = msg;
    setTimeout(() => el.textContent = '', 4000);
  }
}

// =============================================
// WeatherApp Class - Main Controller
// =============================================
class WeatherApp {
  constructor() {
    // NOTE: Replace 'YOUR_API_KEY' with your OpenWeatherMap API key
    // Get free key at: https://openweathermap.org/api
    this.api = new WeatherAPI('YOUR_API_KEY');
    this.ui = new WeatherUI();
    this.bindEvents();
  }

  async searchCity(city) {
    if (!city.trim()) return;
    this.ui.showLoading(true);
    document.getElementById('errorMsg').textContent = '';

    try {
      const { lat, lon, country } = await this.api.getCoords(city);
      const [current, forecast] = await Promise.all([
        this.api.getCurrentWeather(lat, lon),
        this.api.getForecast(lat, lon)
      ]);

      this.ui.renderCurrent(current, country);
      this.ui.renderForecast(forecast);
      this.ui.renderChart(forecast);
      this.ui.showWeather();
    } catch (err) {
      this.ui.showError(err.message || 'Something went wrong. Try again.');
      document.getElementById('loadingState').style.display = 'none';
      document.getElementById('defaultState').style.display = 'block';
    }
  }

  bindEvents() {
    document.getElementById('searchBtn').addEventListener('click', () => {
      this.searchCity(document.getElementById('cityInput').value);
    });

    document.getElementById('cityInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.searchCity(e.target.value);
    });

    document.querySelectorAll('.city-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.getElementById('cityInput').value = chip.dataset.city;
        this.searchCity(chip.dataset.city);
      });
    });
  }
}

// Bootstrap
const weatherApp = new WeatherApp();
