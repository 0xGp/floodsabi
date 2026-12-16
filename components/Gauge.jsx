'use client';

import { gaugeHeight } from '@/lib/risk';
import { useApp } from './ui';

const H = 250;
const y = (p) => 10 + H - p * H;
const FLAGS = [[0.5, 'mark2', '#f2c230', '#251c00'], [0.68, 'mark5', '#c84a0a', '#fff'], [0.84, 'mark10', '#a3161c', '#fff']];

// A painted river staff gauge, like the boards fixed to bridge pillars.
export default function Gauge({ result, base }) {
  const { t } = useApp();
  return (
    <svg className="staff" viewBox="0 0 138 270" role="img" aria-label={`${t('gauge')}: ${t(result.level)}`}>
      <defs><clipPath id="board"><rect x="4" y="10" width="38" height={H} rx="3" /></clipPath></defs>
      <rect x="2" y="8" width="42" height={H + 4} rx="4" fill="#fff" />
      <g clipPath="url(#board)">
        {Array.from({ length: 13 }, (_, i) => (
          <rect key={i} x={i % 2 ? 20 : 6} y={10 + i * 20} width={i % 2 ? 20 : 34} height="10" fill="#10262a" />
        ))}
        <g className="water" opacity=".9" style={{ transform: `translateY(${y(gaugeHeight(result.maxFlow, base)).toFixed(1)}px)` }}>
          <path className="wave" d="M0 4q10-8 20 0t20 0 20 0 20 0 20 0V290H0z" fill="#2b7c86" />
        </g>
      </g>
      {FLAGS.map(([p, key, fill, ink]) => (
        <g key={key}>
          <path d={`M40 ${y(p)}h8l5-11h83v22H53l-5-11z`} fill={fill} stroke="#fff" strokeWidth="1.5" />
          <text x="94" y={y(p) + 4} textAnchor="middle" fontSize={t(key).length > 14 ? 8.6 : 11.5} fontWeight="700" fill={ink}>{t(key)}</text>
        </g>
      ))}
    </svg>
  );
}
