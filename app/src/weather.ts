import { Day } from './gdd';

const iso = (d: Date) => d.toISOString().slice(0, 10);

/** Факт (архів до вчора) + прогноз (до 16 днів) для точки. Сьогодні вважається прогнозом. */
export async function loadWeather(lat: number, lon: number, startDate: string): Promise<Day[]> {
  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400000);
  const q = `latitude=${lat}&longitude=${lon}&daily=temperature_2m_mean&timezone=auto`;

  const [arch, fc] = await Promise.all([
    startDate <= iso(yesterday)
      ? fetch(`https://archive-api.open-meteo.com/v1/archive?${q}&start_date=${startDate}&end_date=${iso(yesterday)}`).then((r) => r.json())
      : Promise.resolve(null),
    fetch(`https://api.open-meteo.com/v1/forecast?${q}&forecast_days=16`).then((r) => r.json()),
  ]);

  if (arch?.error) throw new Error(arch.reason ?? 'Помилка архіву погоди');
  if (fc?.error) throw new Error(fc.reason ?? 'Помилка прогнозу погоди');

  const toDays = (j: any, kind: Day['kind']): Day[] =>
    (j?.daily?.time ?? [])
      .map((date: string, i: number) => ({ date, tmean: j.daily.temperature_2m_mean[i], kind }))
      .filter((d: Day) => typeof d.tmean === 'number');

  return [...toDays(arch, 'fact'), ...toDays(fc, 'forecast')];
}
