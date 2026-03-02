
const SKILL_CATEGORIES = {
  programming: ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'golang', 'rust', 'php', 'swift', 'kotlin', 'scala', 'r', 'matlab', 'perl', 'bash', 'shell', 'powershell'],
  frontend: ['react', 'reactjs', 'react.js', 'angular', 'angularjs', 'vue', 'vuejs', 'vue.js', 'next.js', 'nextjs', 'nuxt', 'svelte', 'html', 'css', 'sass', 'scss', 'tailwind', 'bootstrap', 'webpack', 'vite', 'redux', 'mobx', 'graphql'],
  backend: ['node.js', 'nodejs', 'express', 'django', 'flask', 'fastapi', 'spring', 'spring boot', 'rails', 'laravel', 'asp.net', '.net', 'nestjs', 'hapi', 'koa', 'restful', 'rest api', 'microservices', 'grpc'],
  database: ['sql', 'mysql', 'postgresql', 'postgres', 'mongodb', 'redis', 'elasticsearch', 'firebase', 'cassandra', 'dynamodb', 'sqlite', 'oracle', 'mssql', 'neo4j', 'influxdb', 'supabase'],
  cloud: ['aws', 'amazon web services', 'azure', 'gcp', 'google cloud', 'heroku', 'vercel', 'netlify', 'digitalocean', 'terraform', 'cloudformation', 'pulumi'],
  devops: ['docker', 'kubernetes', 'k8s', 'ci/cd', 'jenkins', 'github actions', 'gitlab ci', 'circleci', 'travis ci', 'ansible', 'chef', 'puppet', 'prometheus', 'grafana', 'nginx', 'apache'],
  ai_ml: ['machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'pandas', 'numpy', 'nlp', 'computer vision', 'llm', 'openai', 'langchain', 'hugging face', 'data science', 'neural networks'],
  mobile: ['ios', 'android', 'react native', 'flutter', 'xamarin', 'objective-c', 'swift', 'ionic', 'cordova'],
  testing: ['unit testing', 'jest', 'mocha', 'chai', 'cypress', 'selenium', 'playwright', 'pytest', 'junit', 'test driven', 'tdd', 'bdd'],
  soft_skills: ['leadership', 'communication', 'teamwork', 'problem solving', 'analytical', 'critical thinking', 'project management', 'agile', 'scrum', 'kanban', 'collaboration', 'mentoring', 'presentation'],
  design: ['figma', 'sketch', 'adobe xd', 'invision', 'ui/ux', 'user experience', 'wireframing', 'prototyping', 'photoshop', 'illustrator'],
  security: ['cybersecurity', 'owasp', 'penetration testing', 'soc 2', 'iso 27001', 'oauth', 'jwt', 'ssl', 'tls', 'encryption', 'authentication']
};

const ALL_SKILLS = Object.values(SKILL_CATEGORIES).flat();

function extractSkillsFromText(text) {
  const lower = text.toLowerCase();
  return ALL_SKILLS.filter(skill => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    return regex.test(lower);
  });
}

function extractKeywords(text) {
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'be', 'been',
    'have', 'has', 'will', 'would', 'could', 'should', 'may', 'might',
    'must', 'shall', 'can', 'do', 'did', 'does', 'not', 'this', 'that',
    'these', 'those', 'we', 'you', 'our', 'your', 'their', 'its', 'it',
    'he', 'she', 'they', 'who', 'what', 'which', 'where', 'when', 'how',
    'why', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other',
    'some', 'such', 'than', 'too', 'very', 'just', 'also', 'well', 'own'
  ]);

  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s.+#]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 2 && !stopWords.has(w))
    .reduce((acc, word) => {
      acc[word] = (acc[word] || 0) + 1;
      return acc;
    }, {});
}

function detectExperienceYears(text) {
  const patterns = [
    /(\d+)\+?\s*years?\s*(?:of\s+)?(?:experience|exp)/gi,
    /(\d+)\+?\s*yrs?\s*(?:of\s+)?(?:experience|exp)/gi,
  ];
  const years = [];
  patterns.forEach(p => {
    let m;
    while ((m = p.exec(text)) !== null) {
      years.push(parseInt(m[1]));
    }
  });
  return years.length > 0 ? Math.max(...years) : 0;
}

function detectEducation(text) {
  const lower = text.toLowerCase();
  if (lower.includes('phd') || lower.includes('doctorate')) return { level: 'PhD', score: 100 };
  if (lower.includes('master') || lower.includes('msc') || lower.includes('mba') || lower.includes('m.s.')) return { level: "Master's", score: 90 };
  if (lower.includes('bachelor') || lower.includes('bsc') || lower.includes('b.s.') || lower.includes('b.e.') || lower.includes('b.tech')) return { level: "Bachelor's", score: 80 };
  if (lower.includes('associate') || lower.includes('diploma')) return { level: 'Associate/Diploma', score: 60 };
  return { level: 'Not specified', score: 40 };
}

function generateFormattingSuggestions(resumeText) {
  const suggestions = [];
  const lower = resumeText.toLowerCase();

  if (!lower.includes('@') || !lower.match(/\d{3}[-.\s]?\d{3}[-.\s]?\d{4}|\+\d{10,}/)) {
    suggestions.push('Add complete contact information (email, phone number, LinkedIn URL)');
  }
  if (!lower.includes('linkedin.com') && !lower.includes('github.com')) {
    suggestions.push('Include LinkedIn profile and GitHub/portfolio links for online presence');
  }
  if (resumeText.split(/\n/).length < 20) {
    suggestions.push('Expand your resume with more detail about responsibilities and achievements');
  }
  if (!lower.match(/\b(increased|reduced|improved|achieved|delivered|generated|saved|managed)\b/)) {
    suggestions.push('Add quantifiable achievements using action verbs (e.g., "Increased performance by 30%")');
  }
  if (!lower.includes('summary') && !lower.includes('objective') && !lower.includes('profile')) {
    suggestions.push('Add a professional summary/objective at the top of your resume');
  }
  if (lower.match(/\b(responsible for|worked on|helped with)\b/g)?.length > 3) {
    suggestions.push('Replace passive phrases like "responsible for" with strong action verbs');
  }
  if (resumeText.length > 8000) {
    suggestions.push('Consider condensing to 1-2 pages — recruiters spend an average of 6 seconds per resume');
  }

  return suggestions;
}

function analyzeWithRules(resumeText, jobDescription) {
  const resumeSkills = extractSkillsFromText(resumeText);
  const jobSkills = extractSkillsFromText(jobDescription);
  const resumeKeywords = extractKeywords(resumeText);
  const jobKeywords = extractKeywords(jobDescription);

  // Skill matching
  const matchedSkills = resumeSkills.filter(s => jobSkills.includes(s));
  const missingSkills = jobSkills.filter(s => !resumeSkills.includes(s));
  const skillMatchPct = jobSkills.length > 0
    ? Math.round((matchedSkills.length / jobSkills.length) * 100)
    : 50;

  // Keyword matching
  const jobKeywordList = Object.keys(jobKeywords).filter(k => jobKeywords[k] > 1 || k.length > 5);
  const matchedKeywords = jobKeywordList.filter(k => resumeKeywords[k]);
  const keywordMatchPct = jobKeywordList.length > 0
    ? Math.round((matchedKeywords.length / jobKeywordList.length) * 100)
    : 50;

  // Experience analysis
  const resumeExp = detectExperienceYears(resumeText);
  const jobExpMatch = detectExperienceYears(jobDescription);
  const experienceMatch = jobExpMatch === 0 ? 70
    : resumeExp >= jobExpMatch ? 100
    : Math.round((resumeExp / jobExpMatch) * 100);

  // Education
  const educationInfo = detectEducation(resumeText);
  const educationMatch = educationInfo.score;

  // Composite score
  const compatibilityScore = Math.round(
    skillMatchPct * 0.40 +
    keywordMatchPct * 0.25 +
    experienceMatch * 0.20 +
    educationMatch * 0.15
  );

  // Strengths
  const strengths = [];
  if (matchedSkills.length > 5) strengths.push(`Strong skill alignment: ${matchedSkills.slice(0, 3).join(', ')} and ${matchedSkills.length - 3} more matched skills`);
  if (resumeExp > 0) strengths.push(`${resumeExp}+ years of experience demonstrated`);
  if (educationInfo.level !== 'Not specified') strengths.push(`${educationInfo.level} degree qualification present`);
  if (skillMatchPct >= 70) strengths.push('Core technical requirements are well covered');
  if (strengths.length === 0) strengths.push('Resume contains relevant industry terminology');

  // Weaknesses
  const weaknesses = [];
  if (missingSkills.length > 3) weaknesses.push(`${missingSkills.length} required skills not found in resume`);
  if (keywordMatchPct < 50) weaknesses.push('Resume lacks many job-description keywords (ATS risk)');
  if (!resumeText.toLowerCase().match(/\b(led|built|developed|architected|optimized)\b/)) {
    weaknesses.push('Missing strong leadership/ownership action verbs');
  }

  // Keyword suggestions
  const missingKeywords = jobKeywordList
    .filter(k => !resumeKeywords[k] && k.length > 4)
    .slice(0, 10);

  const suggestions = missingSkills.slice(0, 5).map(skill => ({
    type: 'skill',
    title: `Add "${skill}" to your skillset`,
    description: `The job requires "${skill}" which is not present in your resume. Consider gaining this skill or highlighting adjacent experience.`,
    priority: matchedSkills.length < 5 ? 'high' : 'medium'
  }));

  missingKeywords.slice(0, 5).forEach(kw => {
    suggestions.push({
      type: 'keyword',
      title: `Include keyword: "${kw}"`,
      description: `This keyword appears in the job description but not your resume. ATS systems may filter out your resume without it.`,
      priority: 'medium'
    });
  });

  return {
    compatibilityScore: Math.min(100, Math.max(0, compatibilityScore)),
    skillMatchPercentage: skillMatchPct,
    keywordMatchPercentage: keywordMatchPct,
    experienceMatch: Math.min(100, experienceMatch),
    educationMatch,
    matchedSkills,
    missingSkills: missingSkills.slice(0, 15),
    missingKeywords: missingKeywords.slice(0, 10),
    strengths,
    weaknesses,
    suggestions,
    formattingSuggestions: generateFormattingSuggestions(resumeText),
    education: educationInfo,
    detectedExperienceYears: resumeExp,
    requiredExperienceYears: jobExpMatch,
    totalSkillsInJob: jobSkills.length,
    totalSkillsInResume: resumeSkills.length,
    summary: generateSummary(compatibilityScore, skillMatchPct, missingSkills.length),
    analysisMode: 'rule-based'
  };
}

function generateSummary(score, skillMatch, missingCount) {
  if (score >= 80) return `Excellent match! Your profile aligns strongly with this role. With ${missingCount} minor skill gaps, you're a top candidate.`;
  if (score >= 60) return `Good match with room to improve. You meet the core requirements but addressing ${missingCount} skill gaps would significantly boost your chances.`;
  if (score >= 40) return `Moderate compatibility. The role requires several skills not currently in your resume. Targeted skill development and resume optimization is recommended.`;
  return `Low compatibility currently. This role has requirements that differ significantly from your current profile. Consider upskilling or targeting better-matched positions.`;
}

module.exports = { analyzeWithRules };
