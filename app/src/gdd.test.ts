import { describe, it, expect } from 'vitest';
import { dailyGdd, accumulate, summarize, Day } from './gdd';

describe('gdd', () => {
  it('рахує лише вище порогу', () => {
    expect(dailyGdd(15, 10)).toBe(5);
    expect(dailyGdd(8, 10)).toBe(0);
  });
  it('приклад з концепту: 15 -> 5, потім 17 -> +7 = 12', () => {
    const days: Day[] = [
      { date: '2026-04-01', tmean: 15, kind: 'fact' },
      { date: '2026-04-02', tmean: 17, kind: 'fact' },
    ];
    expect(accumulate(days, 10, '2026-04-01').map((p) => p.cumulative)).toEqual([5, 12]);
  });
  it('ігнорує дні до старту', () => {
    const days: Day[] = [
      { date: '2026-02-28', tmean: 20, kind: 'fact' },
      { date: '2026-03-01', tmean: 12, kind: 'fact' },
    ];
    expect(accumulate(days, 10, '2026-03-01')[0].cumulative).toBe(2);
  });
  it('знаходить дату за прогнозом і залишок за фактом', () => {
    const days: Day[] = [
      { date: '2026-04-01', tmean: 20, kind: 'fact' },
      { date: '2026-04-02', tmean: 20, kind: 'forecast' },
      { date: '2026-04-03', tmean: 20, kind: 'forecast' },
    ];
    const s = summarize(accumulate(days, 10, '2026-04-01'), 25);
    expect(s.accumulatedFact).toBe(10);
    expect(s.remaining).toBe(15);
    expect(s.reachDate).toBe('2026-04-03');
  });
});
