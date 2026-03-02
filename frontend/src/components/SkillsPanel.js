import React, { useState } from 'react';
import './SkillsPanel.css';

export default function SkillsPanel({ matched, missing, totalInJob, totalInResume }) {
  const [filter, setFilter] = useState('all');

  return (
    <div className="skills-panel">
      {/* Stats row */}
      <div className="skills-stats">
        <div className="stat-block">
          <div className="stat-num" style={{ color: 'var(--green)' }}>{matched.length}</div>
          <div className="stat-label">Skills Matched</div>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-block">
          <div className="stat-num" style={{ color: 'var(--red)' }}>{missing.length}</div>
          <div className="stat-label">Skills Missing</div>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-block">
          <div className="stat-num" style={{ color: 'var(--accent)' }}>{totalInJob}</div>
          <div className="stat-label">Required by Job</div>
        </div>
        <div className="stat-divider"></div>
        <div className="stat-block">
          <div className="stat-num" style={{ color: 'var(--yellow)' }}>{totalInResume}</div>
          <div className="stat-label">In Your Resume</div>
        </div>
      </div>

      {/* Filter */}
      <div className="skills-filter">
        {['all', 'matched', 'missing'].map(f => (
          <button
            key={f}
            className={`filter-btn ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f === 'matched' ? `✓ Matched (${matched.length})` :
             f === 'missing' ? `✗ Missing (${missing.length})` :
             `All (${matched.length + missing.length})`}
          </button>
        ))}
      </div>

      {/* Skills grid */}
      <div className="skills-grid">
        {(filter === 'all' || filter === 'matched') && matched.map((skill, i) => (
          <div key={`m-${i}`} className="skill-chip skill-matched">
            <span className="skill-dot skill-dot-green"></span>
            {skill}
          </div>
        ))}
        {(filter === 'all' || filter === 'missing') && missing.map((skill, i) => (
          <div key={`x-${i}`} className="skill-chip skill-missing">
            <span className="skill-dot skill-dot-red"></span>
            {skill}
          </div>
        ))}
      </div>

      {matched.length === 0 && missing.length === 0 && (
        <div className="skills-empty">
          No specific technical skills detected. Try adding more technical terminology to your resume.
        </div>
      )}
    </div>
  );
}
