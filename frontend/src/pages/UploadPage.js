import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from 'axios';
import './UploadPage.css';

const MAX_MB = 5;

export default function UploadPage({ onComplete }) {
  const [file, setFile] = useState(null);
  const [jobDesc, setJobDesc] = useState('');
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [privacyAck, setPrivacyAck] = useState(false);

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length > 0) {
      const err = rejected[0].errors[0];
      toast.error(err.code === 'file-too-large'
        ? `File too large. Max ${MAX_MB}MB allowed.`
        : 'Invalid file type. Use PDF, DOC or DOCX.');
      return;
    }
    if (accepted.length > 0) {
      setFile(accepted[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    maxFiles: 1,
    maxSize: MAX_MB * 1024 * 1024
  });

  const handleSubmit = async () => {
    if (!file) return toast.error('Please upload a resume file.');
    if (jobDesc.trim().length < 50) return toast.error('Please provide a more detailed job description (min 50 chars).');
    if (!privacyAck) return toast.error('Please acknowledge the data privacy policy.');

    setUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('resume', file);

      const uploadRes = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          setUploadProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      const { text: resumeText, fileName, wordCount, expiresAt } = uploadRes.data;

      toast.success(`Parsed ${wordCount} words from resume`);
      setUploading(false);
      setAnalyzing(true);

      const analyzeRes = await axios.post('/api/analyze', {
        resumeText,
        jobDescription: jobDesc
      });

      const { analysis } = analyzeRes.data;
      analysis.fileName = fileName;
      analysis.wordCount = wordCount;
      analysis.expiresAt = expiresAt;

      onComplete(analysis, jobDesc);

    } catch (error) {
      const msg = error.response?.data?.error || 'An error occurred. Please try again.';
      toast.error(msg);
      setUploading(false);
      setAnalyzing(false);
      setUploadProgress(0);
    }
  };

  const isProcessing = uploading || analyzing;

  return (
    <div className="upload-page">
      {/* Header */}
      <motion.header
        className="upload-header"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="logo">
          <div className="logo-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 12h6M9 16h6M17 21H7a2 2 0 01-2-2V5a2 2 0 012-2h7l5 5v11a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="19" cy="19" r="3" fill="#00d4ff" fillOpacity="0.3" stroke="#00d4ff" strokeWidth="1.5"/>
              <path d="M19 17.5v1.5l1 1" stroke="#00d4ff" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="logo-text">ResumeAI</span>
        </div>
        <div className="header-badge">
          <span className="status-dot"></span>
          AI Analysis Ready
        </div>
      </motion.header>

      <main className="upload-main">
        {/* Hero */}
        <motion.div
          className="hero"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
        >
          <div className="hero-tag">Intelligent Screening Platform</div>
          <h1 className="hero-title">
            Match your resume<br />
            <span className="hero-accent">to any job description</span>
          </h1>
          <p className="hero-sub">
            Upload your resume and paste the job requirements. Our AI extracts skills,
            identifies gaps, and gives you an actionable compatibility score.
          </p>
        </motion.div>

        <div className="upload-grid">
          {/* Left: Resume Upload */}
          <motion.div
            className="upload-panel"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="panel-label">
              <span className="panel-num">01</span>
              <span>Upload Resume</span>
            </div>

            <div
              {...getRootProps()}
              className={`dropzone ${isDragActive ? 'active' : ''} ${file ? 'has-file' : ''}`}
            >
              <input {...getInputProps()} />
              {file ? (
                <div className="file-preview">
                  <div className="file-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" fill="rgba(0,212,255,0.15)" stroke="#00d4ff" strokeWidth="1.5"/>
                      <path d="M14 2v6h6" stroke="#00d4ff" strokeWidth="1.5"/>
                      <path d="M9 13h6M9 17h4" stroke="#00d4ff" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div className="file-info">
                    <div className="file-name">{file.name}</div>
                    <div className="file-size">{(file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <button
                    className="file-remove"
                    onClick={(e) => { e.stopPropagation(); setFile(null); }}
                    title="Remove file"
                  >
                    ×
                  </button>
                </div>
              ) : (
                <div className="dropzone-content">
                  <div className="drop-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      <polyline points="17 8 12 3 7 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div className="drop-text">
                    {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
                  </div>
                  <div className="drop-sub">or click to browse</div>
                  <div className="drop-formats">PDF · DOC · DOCX — max {MAX_MB}MB</div>
                </div>
              )}
            </div>

            {/* Privacy Notice */}
            <div className="privacy-box">
              <div className="privacy-header">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="#10b981" strokeWidth="1.5" strokeLinejoin="round"/>
                  <path d="M9 12l2 2 4-4" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Data Privacy Policy</span>
              </div>
              <p className="privacy-text">
                Files are processed in memory and stored temporarily. All uploads are
                automatically deleted within 1 hour. We never share or store your resume data long-term.
              </p>
              <label className="privacy-check">
                <input
                  type="checkbox"
                  checked={privacyAck}
                  onChange={e => setPrivacyAck(e.target.checked)}
                />
                <span className="checkmark"></span>
                <span>I understand my data will be deleted after 1 hour</span>
              </label>
            </div>
          </motion.div>

          {/* Right: Job Description */}
          <motion.div
            className="jd-panel"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <div className="panel-label">
              <span className="panel-num">02</span>
              <span>Job Description</span>
            </div>

            <textarea
              className="jd-textarea"
              placeholder="Paste the full job description here...

Include:
• Required skills and technologies
• Years of experience required
• Responsibilities
• Education requirements
• Nice-to-have qualifications"
              value={jobDesc}
              onChange={e => setJobDesc(e.target.value)}
              rows={14}
            />
            <div className="jd-meta">
              <span className={jobDesc.length < 50 ? 'warn' : 'ok'}>
                {jobDesc.length} characters {jobDesc.length < 50 ? '(too short)' : '✓'}
              </span>
              <span>{jobDesc.trim().split(/\s+/).filter(Boolean).length} words</span>
            </div>
          </motion.div>
        </div>

        {/* Submit */}
        <motion.div
          className="submit-area"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          {isProcessing ? (
            <div className="processing-state">
              <div className="processing-spinner"></div>
              <div className="processing-text">
                {uploading ? `Uploading & parsing resume... ${uploadProgress}%` : 'AI analyzing compatibility...'}
              </div>
              {uploading && (
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${uploadProgress}%` }}></div>
                </div>
              )}
            </div>
          ) : (
            <button
              className="btn btn-primary btn-analyze"
              onClick={handleSubmit}
              disabled={!file || jobDesc.trim().length < 50 || !privacyAck}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
              </svg>
              Analyze Resume
            </button>
          )}

          <div className="submit-info">
            <span>✓ Free to use</span>
            <span>✓ No account required</span>
            <span>✓ AI + rule-based analysis</span>
            <span>✓ Files auto-deleted</span>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
