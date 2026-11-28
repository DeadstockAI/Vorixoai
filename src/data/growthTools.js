export function hasDemandForecast(plan) {
  return plan === "pro-plus" || plan === "business";
}

export function demandForecast(days, now = Date.now()) {
  const latest = new Date(now).toISOString().slice(0, 10);
  const oldest = new Date(now - 29 * 86400000).toISOString().slice(0, 10);
  const recent = Object.entries(days ?? {}).filter(([date, units]) =>
    date >= oldest && date <= latest && Number.isFinite(units) && units >= 0);
  const reportedDays = recent.length;
  if (reportedDays < 7) return { reportedDays };
  const rate = recent.reduce((sum, [, units]) => sum + units, 0) / reportedDays;
  return { reportedDays, dailyRate: rate, horizons: [7, 30, 90, 180].map((days) => ({ days, units: Math.round(rate * days) })) };
}
