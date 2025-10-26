export function estimateGdp(population, exchange_rate) {
  const randomMultiplier = Math.floor(Math.random() * (2000 - 1000 + 1)) + 1000;
  const estimated_gdp = (Number(population) * randomMultiplier) / exchange_rate;

  return estimated_gdp;
}
