export function formatWeather(weather, unit) {
  const isCelsius = unit === "c";

  const current = weather.current;
  const today = weather.forecast.forecastday[0].day;

  const location = weather.location;

  const country =
    location.country === "United Kingdom" ? "UK" : location.country;

  const area =
    location.country === "United States of America" ||
    location.country === "Canada"
      ? location.region?.split(",").at(-1)?.trim() || country
      : country;

  const displayWeather = {
    location: [location.name, area].filter(Boolean).join(", "),

    temperature: Math.round(isCelsius ? current.temp_c : current.temp_f),

    feelsLike: Math.round(
      isCelsius ? current.feelslike_c : current.feelslike_f,
    ),

    // WeatherAPI icon for the current condition
    conditionIcon: current.condition.icon.startsWith("//")
      ? `https:${current.condition.icon}`
      : current.condition.icon,

    high: Math.round(isCelsius ? today.maxtemp_c : today.maxtemp_f),

    low: Math.round(isCelsius ? today.mintemp_c : today.mintemp_f),

    humidity: current.humidity,

    wind: Math.round(isCelsius ? current.wind_kph : current.wind_mph),

    windUnit: isCelsius ? "km/h" : "mph",
    temperatureUnit: isCelsius ? "°C" : "°F",
  };

  const dailyForecast = weather.forecast.forecastday.map((forecast, index) => {
    const day = forecast.day;
    const date = new Date(`${forecast.date}T12:00:00`);
    const dayName = date.toLocaleDateString("en-US", {
      weekday: "long",
    });

    return {
      label: index === 0 ? "Today" : dayName,

      condition: day.condition.text,

      icon: day.condition.icon.startsWith("//")
        ? `https:${day.condition.icon}`
        : day.condition.icon,

      high: Math.round(isCelsius ? day.maxtemp_c : day.maxtemp_f),

      low: Math.round(isCelsius ? day.mintemp_c : day.mintemp_f),
    };
  });

  const currentHour = `${weather.location.localtime.slice(0, 13)}:00`;

  const hourlyForecast = weather.forecast.forecastday
    .flatMap((forecast) => forecast.hour)
    .filter((hour) => hour.time >= currentHour)
    .slice(0, 10)
    .map((hour) => {
      const hour24 = Number(hour.time.slice(11, 13));
      const normalizedHour = ((hour24 % 24) + 24) % 24;
      const timeLabel = `${normalizedHour % 12 || 12} ${normalizedHour < 12 ? "AM" : "PM"}`;

      return {
        time: timeLabel,
        condition: hour.condition.text,

        icon: hour.condition.icon.startsWith("//")
          ? `https:${hour.condition.icon}`
          : hour.condition.icon,

        temperature: Math.round(isCelsius ? hour.temp_c : hour.temp_f),

        rainChance: hour.chance_of_rain,
      };
    });
  return {
    displayWeather,
    dailyForecast,
    hourlyForecast,
  };
}
