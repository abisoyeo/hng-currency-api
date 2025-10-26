import CountryModel from "../models/countryModel.js";
import { fetchCountryData, fetchExchangeRate } from "../utils/apiClient.js";
import { estimateGdp } from "../utils/helpers.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createCanvas } from "canvas";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function fetchAndStoreCountries() {
  const countries = await fetchCountryData();
  const rateResponse = await fetchExchangeRate();

  const rates = rateResponse?.rates || {};

  const updatedCountries = [];
  const refreshTime = new Date();

  for (const c of countries) {
    const name = c.name?.toLowerCase();
    const capital = c.capital?.toLowerCase() || null;
    const region = c.region?.toLowerCase() || null;
    const population = c.population?.toString() || null;
    const flag_url = c.flag || null;

    const currency_code = c.currencies?.[0]?.code?.toLowerCase() || null;

    let exchange_rate = null;
    let estimated_gdp = null;

    if (currency_code && rates[currency_code.toUpperCase()]) {
      exchange_rate = rates[currency_code.toUpperCase()];

      estimated_gdp = estimateGdp(population, exchange_rate);
    } else if (!currency_code) {
      exchange_rate = null;
      estimated_gdp = 0;
    } else {
      exchange_rate = null;
      estimated_gdp = null;
    }

    const countryData = {
      name,
      capital,
      region,
      population,
      currency_code,
      exchange_rate,
      estimated_gdp,
      flag_url,
      last_refreshed_at: refreshTime,
    };

    await CountryModel.updateOne({ name }, countryData, { upsert: true });

    updatedCountries.push(name);
  }
  await generateSummaryImage(refreshTime);

  return {
    count: updatedCountries.length,
    last_refreshed_at: refreshTime,
  };
}

export async function findCountryByName(name) {
  return await CountryModel.findOne({
    name: { $regex: new RegExp(`^${name}$`, "i") },
  });
}

export async function findCountries({ region, currency, sort }) {
  const query = {};

  if (region) {
    query.region = { $regex: new RegExp(`^${region}$`, "i") };
  }

  if (currency) {
    query.currency_code = currency.toUpperCase();
  }

  let sortOptions = {};

  if (sort === "gdp_desc") {
    sortOptions = { estimated_gdp: -1 };
  } else if (sort === "gdp_asc") {
    sortOptions = { estimated_gdp: 1 };
  } else if (sort === "population_desc") {
    sortOptions = { population: -1 };
  } else if (sort === "population_asc") {
    sortOptions = { population: 1 };
  } else if (sort === "name_asc") {
    sortOptions = { name: 1 };
  } else if (sort === "name_desc") {
    sortOptions = { name: -1 };
  }

  return await CountryModel.find(query).sort(sortOptions);
}

export async function deleteCountryByName(name) {
  const result = await CountryModel.findOne({
    name: { $regex: new RegExp(`^${name}$`, "i") },
  });

  if (!result) {
    return false;
  }

  await CountryModel.deleteOne({ name: result.name });
  return true;
}

export async function getCountriesStatus() {
  const totalCountries = await CountryModel.countDocuments();

  const latestCountry = await CountryModel.findOne()
    .sort({ last_refreshed_at: -1 })
    .select("last_refreshed_at");

  return {
    total_countries: totalCountries,
    last_refreshed_at: latestCountry?.last_refreshed_at || null,
  };
}

async function generateSummaryImage(refreshTime) {
  try {
    // Get total countries
    const totalCountries = await CountryModel.countDocuments();

    // Get top 5 countries by GDP
    const topCountries = await CountryModel.find()
      .sort({ estimated_gdp: -1 })
      .limit(5)
      .select("name estimated_gdp");

    // Create canvas
    const width = 800;
    const height = 600;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d");

    // Background with gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "#4A90E2");
    gradient.addColorStop(1, "#357ABD");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // White text color for better contrast
    ctx.fillStyle = "#ffffff";

    // Title - using sans-serif (system font)
    ctx.font = "bold 36px sans-serif";
    ctx.fillText("Countries Summary", 50, 70);

    // Total countries
    ctx.font = "28px sans-serif";
    ctx.fillText(`Total Countries: ${totalCountries}`, 50, 130);

    // Top 5 countries header
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("Top 5 Countries by GDP", 50, 200);

    // Draw top 5 countries
    ctx.font = "22px sans-serif";
    let yPosition = 250;
    topCountries.forEach((country, index) => {
      const gdpFormatted = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }).format(country.estimated_gdp);

      ctx.fillText(
        `${index + 1}. ${country.name} - ${gdpFormatted}`,
        50,
        yPosition
      );
      yPosition += 50;
    });

    // Timestamp
    ctx.font = "20px sans-serif";
    ctx.fillStyle = "#E8F4FF";
    ctx.fillText(
      `Last Refreshed: ${refreshTime.toISOString()}`,
      50,
      height - 40
    );

    // Ensure cache directory exists
    const cacheDir = path.join(__dirname, "..", "..", "cache");
    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }

    // Save image
    const imagePath = path.join(cacheDir, "summary.png");
    const buffer = canvas.toBuffer("image/png");
    fs.writeFileSync(imagePath, buffer);

    console.log(`Summary image saved at ${imagePath}`);
  } catch (error) {
    console.error("Error generating summary image:", error);
    throw error;
  }
}
export async function getSummaryImagePath() {
  const imagePath = path.join(__dirname, "..", "..", "cache", "summary.png");

  if (!fs.existsSync(imagePath)) {
    return null;
  }

  return imagePath;
}
