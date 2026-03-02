const express = require('express');
const router = express.Router();
const { analyzeWithRules } = require('../utils/ruleAnalyzer');

async function analyzeWithAI(resumeText, jobDescription) {
  if (!process.env.OPENAI_API_KEY) return null;

  try {
    const OpenAI = require('openai');
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const prompt = `You are an expert HR analyst and resume coach. Analyze this resume against the job description.

RESUME:
${resumeText.substring(0, 4000)}

JOB DESCRIPTION:
${jobDescription.substring(0, 2000)}

Respond ONLY with valid JSON in this exact format:
{
  "compatibilityScore": <0-100>,
  "skillMatchPercentage": <0-100>,
  "keywordMatchPercentage": <0-100>,
  "experienceMatch": <0-100>,
  "educationMatch": <0-100>,
  "matchedSkills": ["skill1", "skill2"],
  "missingSkills": ["skill1", "skill2"],
  "missingKeywords": ["keyword1", "keyword2"],
  "strengths": ["strength1", "strength2", "strength3"],
  "weaknesses": ["weakness1", "weakness2"],
  "suggestions": [
    {"type": "skill", "title": "...", "description": "...", "priority": "high"},
    {"type": "keyword", "title": "...", "description": "...", "priority": "medium"},
    {"type": "format", "title": "...", "description": "...", "priority": "low"}
  ],
  "formattingSuggestions": ["suggestion1", "suggestion2", "suggestion3"],
  "detectedExperienceYears": <number>,
  "requiredExperienceYears": <number>,
  "education": {"level": "Bachelor's", "score": 80},
  "summary": "2-3 sentence assessment"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: 2000,
      response_format: { type: 'json_object' }
    });

    const result = JSON.parse(response.choices[0].message.content);
    result.analysisMode = 'ai-powered';
    return result;

  } catch (error) {
    console.error('[OpenAI Error]', error.message);
    return null; 
  }
}

router.post('/', async (req, res) => {
  const { resumeText, jobDescription } = req.body;

  if (!resumeText || resumeText.trim().length < 50) {
    return res.status(400).json({ error: 'Resume text is required and must be meaningful.' });
  }

  if (!jobDescription || jobDescription.trim().length < 30) {
    return res.status(400).json({ error: 'Job description is required.' });
  }

  try {
    const startTime = Date.now();

    let result = await analyzeWithAI(resumeText, jobDescription);

    if (!result) {
      result = analyzeWithRules(resumeText, jobDescription);
    }

    result.processingTimeMs = Date.now() - startTime;
    result.analyzedAt = new Date().toISOString();

    res.json({ success: true, analysis: result });

  } catch (error) {
    console.error('[Analysis Error]', error.message);
    res.status(500).json({ error: 'Analysis failed: ' + error.message });
  }
});

module.exports = router;
