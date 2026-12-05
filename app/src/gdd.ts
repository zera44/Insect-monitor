export type Day = { date: string; tmean: number; kind: 'fact' | 'forecast' };
export type SeriesPoint = Day & { daily: number; cumulative: number };

/** Ефективна температура за добу: лише те, що вище порогу розвитку. */
export function dailyGdd(tmean: number, base: number): number {
  return Math.max(0, tmean - base);
}

/** Накопичення СЕТ з початку відліку (дати до startDate ігноруються). */
export function accumulate(days: Day[], base: number, startDate: string): SeriesPoint[] {
  let sum = 0;
  return days
    .filter((d) => d.date >= startDate)
    .map((d) => {
      const daily = dailyGdd(d.tmean, base);
      sum += daily;
      return { ...d, daily, cumulative: sum };
    });
}

/** Перший день, коли накопичена сума досягла цілі (або null, якщо не в межах даних). */
export function reachDate(series: SeriesPoint[], target: number): string | null {
  return series.find((p) => p.cumulative >= target)?.date ?? null;
}

export function summarize(series: SeriesPoint[], target: number) {
  const fact = series.filter((p) => p.kind === 'fact');
  const accumulatedFact = fact.length ? fact[fact.length - 1].cumulative : 0;
  const accumulatedForecast = series.length ? series[series.length - 1].cumulative : 0;
  return {
    accumulatedFact,
    remaining: Math.max(0, target - accumulatedFact),
    reachDate: reachDate(series, target),
    reachedByFact: accumulatedFact >= target,
    accumulatedForecast,
  };
}
