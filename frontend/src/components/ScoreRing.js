import React, { useEffect, useState } from 'react';
import './ScoreRing.css';

export default function ScoreRing({ score, color }) {
  const [animated, setAnimated] = useState(0);
  const size = 140;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (animated / 100) * circ;

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(score), 100);
    return () => clearTimeout(timer);
  }, [score]);

  const getLabel = (s) => s >= 75 ? 'Excellent' : s >= 55 ? 'Good' : s >= 40 ? 'Fair' : 'Low';

  return (
    <div className="score-ring">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Background track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke="var(--bg-3)"
          strokeWidth={stroke}
        />
        {/* Animated progress */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{
            transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            filter: `drop-shadow(0 0 8px ${color}80)`
          }}
        />
        {/* Score text */}
        <text
          x={size / 2} y={size / 2 - 8}
          textAnchor="middle"
          fill="var(--text-0)"
          fontSize="30"
          fontFamily="'Syne', sans-serif"
          fontWeight="800"
          letterSpacing="-1"
        >
          {Math.round(animated)}
        </text>
        <text
          x={size / 2} y={size / 2 + 14}
          textAnchor="middle"
          fill="var(--text-2)"
          fontSize="11"
          fontFamily="'DM Mono', monospace"
          fontWeight="500"
        >
          /100
        </text>
      </svg>
      <div className="ring-label" style={{ color }}>
        {getLabel(score)}
      </div>
    </div>
  );
}
