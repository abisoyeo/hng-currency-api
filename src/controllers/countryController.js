import createError from "http-errors";
import * as countryService from "../services/countryService.js";

export async function getCountryByName(req, res, next) {
  try {
    const { name } = req.params;

    const result = await countryService.findCountryByName(name);

    if (!result) {
      return next(createError(404, "Country not found"));
    }

    res.status(200).json({
      id: result.id,
      name: result.name,
      capital: result.capital,
      region: result.region,
      population: result.population,
      currency_code: result.currency_code,
      exchange_rate: result.exchange_rate,
      estimated_gdp: result.estimated_gdp,
      flag_url: result.flag_url,
      last_refreshed_at: result.last_refreshed_at,
    });
  } catch (error) {
    next(error);
  }
}

export async function getCountries(req, res, next) {
  try {
    const { region, currency, sort } = req.query;

    const countries = await countryService.findCountries({
      region,
      currency,
      sort,
    });

    res.status(200).json(
      countries.map((c) => ({
        id: c.id,
        name: c.name,
        capital: c.capital,
        region: c.region,
        population: c.population,
        currency_code: c.currency_code,
        exchange_rate: c.exchange_rate,
        estimated_gdp: c.estimated_gdp,
        flag_url: c.flag_url,
        last_refreshed_at: c.last_refreshed_at,
      }))
    );
  } catch (error) {
    next(error);
  }
}

export async function syncCountries(req, res, next) {
  try {
    const { count, last_refreshed_at } =
      await countryService.fetchAndStoreCountries();

    res.status(200).json({
      success: true,
      message: "Countries refreshed successfully",
      total: count,
      last_refreshed_at,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCountry(req, res, next) {
  try {
    const { name } = req.params;

    const deleted = await countryService.deleteCountryByName(name);

    if (!deleted) {
      return next(createError(404, "Country not found"));
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function getStatus(req, res, next) {
  try {
    const status = await countryService.getCountriesStatus();

    res.status(200).json({
      total_countries: status.total_countries,
      last_refreshed_at: status.last_refreshed_at,
    });
  } catch (error) {
    next(error);
  }
}

export async function getSummaryImage(req, res, next) {
  try {
    const imagePath = await countryService.getSummaryImagePath();

    if (!imagePath) {
      return res.status(404).json({
        error: "Summary image not found",
      });
    }
    res.setHeader("Content-Type", "image/png");
    res.sendFile(imagePath);
  } catch (error) {
    next(error);
  }
}
