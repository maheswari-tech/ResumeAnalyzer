import React, { useState } from 'react';
import { motion } from 'framer-motion';
import ScoreRing from '../components/ScoreRing';
import SkillsPanel from '../components/SkillsPanel';
import SuggestionsPanel from '../components/SuggestionsPanel';
import MetricsBar from '../components/MetricsBar';
import './AnalysisPage.css';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.5, ease: 'easeOut' }
});

export default function AnalysisPage({ resumeData, jobDescription, onReset }) {
  const [activeTab, setActiveTab] = useState('overview');
  const a = resumeData; // alias

  const scoreColor = a.compatibilityScore >= 75 ? 'var(--green)'
    : a.compatibilityScore >= 55 ? '#84cc16'
    : a.compatibilityScore >= 40 ? 'var(--yellow)'
    : 'var(--red)';

  const scoreLabel = a.compatibilityScore >= 75 ? 'Excellent Match'
    : a.compatibilityScore >= 55 ? 'Good Match'
    : a.compatibilityScore >= 40 ? 'Fair Match'
    : 'Low Match';

  return (
    <div className="analysis-page">
      {/* Header */}
      <header className="analysis-header">
        <div className="header-left">
          <button className="back-btn" onClick={onReset}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M19 12H5M12 19l-7-7 7-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            New Analysis
          </button>
          <div className="header-divider"></div>
          <div className="header-file">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            <span>{a.fileName}</span>
          </div>
        </div>
        <div className="header-right">
          <span className={`badge ${a.analysisMode === 'ai-powered' ? 'badge-ai' : 'badge-rule'}`}>
            {a.analysisMode === 'ai-powered' ? '✦ AI Powered' : '⚡ Smart Analysis'}
          </span>
          <span className="analysis-time">{new Date(a.analyzedAt).toLocaleTimeString()}</span>
        </div>
      </header>

      <div className="analysis-body">
        {/* Score Hero */}
        <motion.div className="score-hero" {...fadeUp(0)}>
          <div className="score-main">
            <ScoreRing score={a.compatibilityScore} color={scoreColor} />
            <div className="score-details">
              <div className="score-label" style={{ color: scoreColor }}>{scoreLabel}</div>
              <p className="score-summary">{a.summary}</p>
              <div className="score-tags">
                <span className="tag tag-blue">{a.wordCount} words parsed</span>
                {a.detectedExperienceYears > 0 && (
                  <span className="tag tag-yellow">{a.detectedExperienceYears}+ yrs exp</span>
                )}
                <span className="tag tag-green">{a.education?.level}</span>
                <span className="tag tag-blue">{a.matchedSkills?.length} skills matched</span>
              </div>
            </div>
          </div>

          <div className="score-metrics-row">
            <MetricsBar label="Skill Match" value={a.skillMatchPercentage} color="var(--accent)" />
            <MetricsBar label="Keyword Match" value={a.keywordMatchPercentage} color="#7c3aed" />
            <MetricsBar label="Experience" value={a.experienceMatch} color="var(--yellow)" />
            <MetricsBar label="Education" value={a.educationMatch} color="var(--green)" />
          </div>

          {a.expiresAt && (
            <div className="privacy-notice">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              Your resume file will be auto-deleted at {new Date(a.expiresAt).toLocaleTimeString()} today.
            </div>
          )}
        </motion.div>

        {/* Tabs */}
        <motion.div className="tabs-nav" {...fadeUp(0.15)}>
          {['overview', 'skills', 'suggestions', 'keywords'].map(tab => (
            <button
              key={tab}
              className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </motion.div>

        {/* Tab Content */}
        <motion.div className="tab-content" key={activeTab} {...fadeUp(0.05)}>

          {activeTab === 'overview' && (
            <div className="overview-grid">
              {/* Strengths */}
              <div className="card">
                <h3 className="card-title">
                  <span className="card-icon" style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--green)' }}>✓</span>
                  Strengths
                </h3>
                <ul className="strength-list">
                  {(a.strengths || []).map((s, i) => (
                    <li key={i} className="strength-item">
                      <span className="bullet-green">▸</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="card">
                <h3 className="card-title">
                  <span className="card-icon" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--red)' }}>!</span>
                  Areas to Improve
                </h3>
                <ul className="strength-list">
                  {(a.weaknesses || ['No major weaknesses identified']).map((w, i) => (
                    <li key={i} className="strength-item">
                      <span className="bullet-red">▸</span>
                      {w}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Formatting Suggestions */}
              <div className="card col-span-2">
                <h3 className="card-title">
                  <span className="card-icon" style={{ background: 'rgba(245,158,11,0.1)', color: 'var(--yellow)' }}>✦</span>
                  Formatting Improvements
                </h3>
                <div className="formatting-grid">
                  {(a.formattingSuggestions || []).map((s, i) => (
                    <div key={i} className="format-item">
                      <div className="format-num">{String(i + 1).padStart(2, '0')}</div>
                      <p>{s}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'skills' && (
            <SkillsPanel
              matched={a.matchedSkills || []}
              missing={a.missingSkills || []}
              totalInJob={a.totalSkillsInJob || 0}
              totalInResume={a.totalSkillsInResume || 0}
            />
          )}

          {activeTab === 'suggestions' && (
            <SuggestionsPanel suggestions={a.suggestions || []} />
          )}

          {activeTab === 'keywords' && (
            <div className="keywords-panel">
              <div className="kw-header">
                <div>
                  <h3>Missing Keywords</h3>
                  <p>These keywords appear in the job description but are absent from your resume. ATS systems filter by these.</p>
                </div>
                <div className="kw-stat">
                  <span className="kw-count">{(a.missingKeywords || []).length}</span>
                  <span>missing</span>
                </div>
              </div>
              <div className="kw-cloud">
                {(a.missingKeywords || []).map((kw, i) => (
                  <div key={i} className={`kw-tag priority-${i < 3 ? 'high' : i < 7 ? 'med' : 'low'}`}>
                    {kw}
                    {i < 3 && <span className="kw-dot"></span>}
                  </div>
                ))}
              </div>
              <div className="kw-tip">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                Naturally incorporate these keywords into your resume by describing relevant experience.
                Avoid keyword stuffing — ATS systems are getting smarter.
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
