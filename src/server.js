import express from "express";
import "dotenv/config";
import { fileURLToPath } from "node:url";
import { getWeather, searchLocations } from "./services/weatherService.js";
import { formatWeather } from "./utils/formatWeather.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Configure the template engine
app.set("view engine", "ejs");

app.set("views", fileURLToPath(new URL("../views/", import.meta.url)));

// Serve static files
app.use(express.static(fileURLToPath(new URL("../public/", import.meta.url))));
app.get("/api/locations", async (req, res) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";

  if (query.length < 2) {
    return res.json([]);
  }

  if (query.length > 80) {
    return res.status(400).json({
      message: "Search query is too long.",
    });
  }

  try {
    const locations = await searchLocations(query);

    return res.json(locations.slice(0, 8));
  } catch (error) {
    if (error.code === 1006) {
      return res.json([]);
    }

    console.error("Location search error:", error.message);

    return res.status(502).json({
      message: "Location search is temporarily unavailable.",
    });
  }
});

app.get("/", async (req, res) => {
  const locationId =
    typeof req.query.locationId === "string" &&
    /^\d+$/.test(req.query.locationId)
      ? req.query.locationId
      : "";
  const unit = req.query.unit === "c" ? "c" : "f";
  const city =
    typeof req.query.city === "string"
      ? req.query.city.trim() || "Orlando"
      : "Orlando";

  try {
    const requestedLocation = locationId ? `id:${locationId}` : city;

    const weather = await getWeather(requestedLocation);
    const displayData = formatWeather(weather, unit);

    //  console.log(weather);
    //     console.log("Entering day");
    //     console.log(weather.forecast.forecastday[0]);
    // console.log("City:", weather.location.name);
    // console.log("Temperature:", current.temp_f);
    // console.log("Condition:", current.condition.text);

    res.render("index", {
      appName: "Skyscape",
      tagline: "Your weather, beautifully visualized.",
      unit,
      city,
      locationId,
      errorMessage: null,
      ...displayData,
    });
  } catch (error) {
    console.error("Weather error:", error.message);

    const isLocationError = error.code === 1006;

    const errorMessage = isLocationError
      ? `We couldn't find weather for "${city}". Try another location.`
      : "Weather data is temporarily unavailable. Please try again.";

    return res.status(isLocationError ? 404 : 502).render("index", {
      appName: "Skyscape",
      tagline: "Your weather, beautifully visualized.",
      city,
      unit,
      locationId,
      errorMessage,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is listening on http://localhost:${PORT}`);
});
