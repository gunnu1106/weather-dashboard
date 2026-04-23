# WeatherNow - Live Weather Dashboard

A live weather dashboard using the OpenWeatherMap API with Chart.js for temperature trends.

## Live Demo
[View Live](https://gunnu1106.github.io/weather-dashboard)

## Features
- Real-time weather data for any city
- 5-day forecast
- 24-hour temperature trend chart
- Wind speed, humidity, pressure, visibility stats
- Quick city chips for popular cities
- Fully responsive

## Tech Stack
`HTML5` `CSS3` `JavaScript (ES6+)` `Chart.js` `OpenWeatherMap API` `Async/Await` `OOP`

## OOP Design
- `WeatherAPI` class — handles all API calls (geocoding, current weather, forecast)
- `WeatherUI` class — handles all DOM rendering and chart updates
- `WeatherApp` class — main controller, binds events

## Setup
1. Get a free API key from [openweathermap.org](https://openweathermap.org/api)
2. Open `script.js` and replace `YOUR_API_KEY` with your key
3. Open `index.html` in browser

```bash
git clone https://github.com/gunnu1106/weather-dashboard.git
cd weather-dashboard
# Add your API key in script.js
open index.html
```

---
Made by [Gunjan Rani](https://github.com/gunnu1106)
