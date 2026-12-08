# Skyscape

A responsive weather application that provides real-time weather conditions, location-based forecasts, and an intuitive search experience through a modern, weather-inspired interface.

## Live Demo

[Explore Skyscape](https://skyscape-3kd1.onrender.com)

Note: The application is hosted on Render's free tier.
The initial load may take up to a minute after inactivity.

## Features

- Real-time weather conditions
- Location search with autocomplete
- Hourly weather forecasts
- Three-day weather forecasts
- Fahrenheit and Celsius temperature toggle
- Responsive design for desktop, tablet, and mobile
- User-friendly error handling
- Secure server-side API integration

## Tech Stack

- JavaScript (ES Modules)
- Node.js
- Express.js
- EJS
- HTML5 and CSS3
- WeatherAPI
- Git and GitHub

## Technical Highlights

- Server-side rendering using EJS
- REST API integration using native Fetch API
- Modular architecture with separate routes, services, and utility functions
- Input validation and centralized API request handling
- Environment-based API key management
- Custom location search endpoint
- API response transformation and formatting

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file using `.env.example` as a template.

```env
PORT=3000
WEATHER_API_KEY=your_api_key_here
```

Obtain an API key from [WeatherAPI](https://www.weatherapi.com/).

### 3. Start the application

```bash
npm start
```

Open `http://localhost:3000` in your browser.

## Development

```bash
npm run dev
```

## Author

Aiman Siddiqui

[GitHub](https://github.com/Aiman-Siddiqui)
