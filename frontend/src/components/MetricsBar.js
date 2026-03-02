import React, { useEffect, useState } from 'react';
import './MetricsBar.css';

export default function MetricsBar({ label, value, color }) {
  const [animated, setAnimated] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(value), 200);
    return () => clearTimeout(t);
  }, [value]);

  return (
    <div className="metrics-bar">
      <div className="metrics-top">
        <span className="metrics-label">{label}</span>
        <span className="metrics-value" style={{ color }}>{value}%</span>
      </div>
      <div className="metrics-track">
        <div
          className="metrics-fill"
          style={{
            width: `${animated}%`,
            background: color,
            boxShadow: `0 0 12px ${color}60`,
            transition: 'width 1s cubic-bezier(0.34, 1.2, 0.64, 1)'
          }}
        />
      </div>
    </div>
  );
}
