import React, { useState } from 'react';
import './SuggestionsPanel.css';

const PRIORITY_CONFIG = {
  high: { label: 'High', color: 'var(--red)', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.25)' },
  medium: { label: 'Medium', color: 'var(--yellow)', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.25)' },
  low: { label: 'Low', color: 'var(--accent)', bg: 'rgba(0,212,255,0.06)', border: 'rgba(0,212,255,0.2)' }
};

const TYPE_ICONS = {
  skill: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  ),
  keyword: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  format: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
};

export default function SuggestionsPanel({ suggestions }) {
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState('all');

  const filtered = suggestions.filter(s =>
    filter === 'all' || s.priority === filter
  );

  const counts = {
    high: suggestions.filter(s => s.priority === 'high').length,
    medium: suggestions.filter(s => s.priority === 'medium').length,
    low: suggestions.filter(s => s.priority === 'low').length
  };

  if (suggestions.length === 0) {
    return (
      <div className="suggestions-empty">
        <div className="empty-icon">✦</div>
        <h3>No suggestions at this time</h3>
        <p>Your resume appears well-optimized for this job description!</p>
      </div>
    );
  }

  return (
    <div className="suggestions-panel">
      {/* Priority filter */}
      <div className="priority-filters">
        <button className={`pf-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          All ({suggestions.length})
        </button>
        {counts.high > 0 && (
          <button className={`pf-btn high ${filter === 'high' ? 'active' : ''}`} onClick={() => setFilter('high')}>
            🔴 High ({counts.high})
          </button>
        )}
        {counts.medium > 0 && (
          <button className={`pf-btn med ${filter === 'medium' ? 'active' : ''}`} onClick={() => setFilter('medium')}>
            🟡 Medium ({counts.medium})
          </button>
        )}
        {counts.low > 0 && (
          <button className={`pf-btn low ${filter === 'low' ? 'active' : ''}`} onClick={() => setFilter('low')}>
            🔵 Low ({counts.low})
          </button>
        )}
      </div>

      {/* Suggestion cards */}
      <div className="suggestions-list">
        {filtered.map((s, i) => {
          const p = PRIORITY_CONFIG[s.priority] || PRIORITY_CONFIG.medium;
          const isOpen = expanded === i;

          return (
            <div
              key={i}
              className={`suggestion-card ${isOpen ? 'open' : ''}`}
              style={{ '--p-color': p.color, '--p-bg': p.bg, '--p-border': p.border }}
              onClick={() => setExpanded(isOpen ? null : i)}
            >
              <div className="suggestion-header">
                <div className="suggestion-type-icon">
                  {TYPE_ICONS[s.type] || TYPE_ICONS.keyword}
                </div>
                <div className="suggestion-meta">
                  <div className="suggestion-title">{s.title}</div>
                  <div className="suggestion-type-label">{s.type}</div>
                </div>
                <div className="suggestion-right">
                  <span className="priority-badge" style={{ color: p.color, background: p.bg, border: `1px solid ${p.border}` }}>
                    {p.label}
                  </span>
                  <span className={`expand-icon ${isOpen ? 'rotated' : ''}`}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </span>
                </div>
              </div>
              {isOpen && (
                <div className="suggestion-body">
                  <p>{s.description}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
