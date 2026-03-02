import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import UploadPage from './pages/UploadPage';
import AnalysisPage from './pages/AnalysisPage';
import './App.css';

export default function App() {
  const [stage, setStage] = useState('upload'); // upload | analyzing | results
  const [resumeData, setResumeData] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [analysisResult, setAnalysisResult] = useState(null);

  const handleUploadComplete = (data, jd) => {
    setResumeData(data);
    setJobDescription(jd);
    setStage('results');
  };

  const handleReset = () => {
    setStage('upload');
    setResumeData(null);
    setJobDescription('');
    setAnalysisResult(null);
  };

  return (
    <div className="app">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#0f172a',
            color: '#e2e8f0',
            border: '1px solid #1e3a5f',
            borderRadius: '8px',
            fontFamily: "'DM Sans', sans-serif"
          }
        }}
      />
      {stage === 'upload' && (
        <UploadPage onComplete={handleUploadComplete} />
      )}
      {stage === 'results' && (
        <AnalysisPage
          resumeData={resumeData}
          jobDescription={jobDescription}
          onReset={handleReset}
        />
      )}
    </div>
  );
}
