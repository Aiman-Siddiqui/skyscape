const BASE_URL = "https://api.weatherapi.com/v1/";

async function requestWeatherAPI(endpoint, params) {
  const apiKey = process.env.WEATHER_API_KEY;

  if (!apiKey) {
    throw new Error("Missing WEATHER_API_KEY");
  }

  const url = new URL(endpoint, BASE_URL);

  url.searchParams.set("key", apiKey);

  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, String(value));
  }

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(
      data.error?.message ?? "Weather API request failed",
    );

    error.code = data.error?.code;
    error.status = response.status;

    throw error;
  }

  return data;
}

export function getWeather(city) {
  return requestWeatherAPI("forecast.json", {
    q: city,
    days: 3,
  });
}

export async function searchLocations(query) {
  const locations = await requestWeatherAPI("search.json", {
    q: query,
  });

  return locations.map((location) => {
    const region = location.region?.split(",").at(-1)?.trim();

    const country =
      location.country === "United States of America"
        ? "USA"
        : location.country === "United Kingdom"
          ? "UK"
          : location.country;

    const detail = [region, country].filter(Boolean).join(", ");

    const area =
      location.country === "United States of America" ||
      location.country === "Canada"
        ? region || country
        : country || region;

    return {
      id: location.id,
      name: location.name,
      detail,
      label: [location.name, area].filter(Boolean).join(", "),
    };
  });
}
