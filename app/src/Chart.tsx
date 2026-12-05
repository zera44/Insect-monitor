import React from 'react';
import Svg, { Polyline, Line, Text as SvgText } from 'react-native-svg';
import { SeriesPoint } from './gdd';

export function Chart({ series, target, width = 320, height = 180 }: { series: SeriesPoint[]; target: number; width?: number; height?: number }) {
  if (series.length < 2) return null;
  const pad = 28;
  const max = Math.max(target, series[series.length - 1].cumulative) * 1.05 || 1;
  const x = (i: number) => pad + (i / (series.length - 1)) * (width - pad - 6);
  const y = (v: number) => height - pad - (v / max) * (height - pad - 8);
  const pts = (arr: { i: number; v: number }[]) => arr.map((p) => `${x(p.i)},${y(p.v)}`).join(' ');
  const all = series.map((p, i) => ({ i, v: p.cumulative, kind: p.kind }));
  const fact = all.filter((p) => p.kind === 'fact');
  const lastFactIdx = fact.length ? fact[fact.length - 1].i : 0;
  const fc = all.filter((p) => p.i >= lastFactIdx);
  return (
    <Svg width={width} height={height}>
      <Line x1={pad} x2={width - 6} y1={y(target)} y2={y(target)} stroke="#c0392b" strokeDasharray="4 4" />
      <SvgText x={pad + 2} y={y(target) - 3} fontSize="10" fill="#c0392b">ціль {target}</SvgText>
      <Line x1={pad} x2={pad} y1={8} y2={height - pad} stroke="#999" />
      <Line x1={pad} x2={width - 6} y1={height - pad} y2={height - pad} stroke="#999" />
      {fc.length > 1 && <Polyline points={pts(fc)} fill="none" stroke="#e67e22" strokeWidth="2" strokeDasharray="5 3" />}
      {fact.length > 1 && <Polyline points={pts(fact)} fill="none" stroke="#2e7d32" strokeWidth="2.5" />}
      <SvgText x={pad} y={height - 10} fontSize="10" fill="#555">{series[0].date.slice(5)}</SvgText>
      <SvgText x={width - 40} y={height - 10} fontSize="10" fill="#555">{series[series.length - 1].date.slice(5)}</SvgText>
    </Svg>
  );
}
