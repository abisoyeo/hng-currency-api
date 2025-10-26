import axios from "axios";

export async function fetchCountryData() {
  try {
    const result = await axios.get(
      "https://restcountries.com/v2/all?fields=name,capital,region,population,flag,currencies",
      {
        timeout: 10000,
      }
    );
    return result.data;
  } catch (error) {
    throw error;
  }
}
export async function fetchExchangeRate() {
  try {
    const result = await axios.get("https://open.er-api.com/v6/latest/USD", {
      timeout: 10000,
    });
    return result.data;
  } catch (error) {
    throw error;
  }
}
