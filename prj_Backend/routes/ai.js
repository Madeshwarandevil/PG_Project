const express = require('express');

const router = express.Router();
const Candidate = require('../models/candidateSchema');
const { analyzeAnswer, transcribeAudio } = require('../services/localAi');

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'to', 'for', 'of', 'in', 'on', 'with', 'is', 'are', 'was',
  'were', 'do', 'did', 'does', 'how', 'what', 'why', 'when', 'where', 'tell', 'about', 'your',
  'you', 'me', 'this', 'that', 'it', 'as', 'at', 'by', 'from', 'into', 'be', 'if', 'i', 'my',
]);

function clampScore(value, fallback) {
  const parsed = Number(value);

  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.max(1, Math.min(100, Math.round(parsed)));
  }

  return fallback;
}

function blendScore(aiValue, fallback, aiWeight = 0.62) {
  const parsed = Number(aiValue);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return Math.max(1, Math.min(100, Math.round(parsed * aiWeight + fallback * (1 - aiWeight))));
}

function classifyQuestion(question) {
  const lower = question.toLowerCase();

  if (
    lower.includes('architecture') ||
    lower.includes('design') ||
    lower.includes('performance') ||
    lower.includes('api') ||
    lower.includes('database') ||
    lower.includes('debug') ||
    lower.includes('testing') ||
    lower.includes('optimize') ||
    lower.includes('algorithm')
  ) {
    return 'technical';
  }

  if (
    lower.includes('project') ||
    lower.includes('built') ||
    lower.includes('worked on') ||
    lower.includes('delivered') ||
    lower.includes('feature') ||
    lower.includes('application')
  ) {
    return 'project';
  }

  if (
    lower.includes('situation') ||
    lower.includes('challenge') ||
    lower.includes('conflict') ||
    lower.includes('team') ||
    lower.includes('deadline') ||
    lower.includes('handle') ||
    lower.includes('difficult')
  ) {
    return 'behavioral';
  }

  if (
    lower.includes('tell me about yourself') ||
    lower.includes('why should we hire you') ||
    lower.includes('strength') ||
    lower.includes('weakness') ||
    lower.includes('why do you want') ||
    lower.includes('introduce yourself')
  ) {
    return 'hr';
  }

  return 'general';
}

function getQuestionKeywords(question) {
  return question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word));
}

function countKeywordHits(text, keywords) {
  return keywords.filter((keyword) => text.includes(keyword)).length;
}

function countMatches(words, list) {
  return words.filter((word) => list.includes(word)).length;
}

function uniqueRatio(words) {
  if (!words.length) {
    return 0;
  }

  return new Set(words).size / words.length;
}

function countRepeatedWords(words) {
  const counts = new Map();

  for (const word of words) {
    if (word.length < 4 || STOP_WORDS.has(word)) {
      continue;
    }

    counts.set(word, (counts.get(word) || 0) + 1);
  }

  let repeated = 0;
  counts.forEach((count) => {
    if (count >= 3) {
      repeated += count - 2;
    }
  });

  return repeated;
}

function startsWithDirectAnswer(transcript) {
  const start = transcript.trim().toLowerCase().slice(0, 80);
  return [
    'i am',
    'i have',
    'my experience',
    'in my',
    'yes',
    'the main',
    'to',
    'first',
  ].some((pattern) => start.startsWith(pattern));
}

function detectStarSignals(text) {
  const lower = text.toLowerCase();
  return {
    situation: /situation|context|at that time|in that project|in my previous role/.test(lower),
    task: /my responsibility|my role|i was responsible|the task|objective/.test(lower),
    action: /i built|i implemented|i created|i designed|i led|i solved|i optimized/.test(lower),
    result: /result|impact|improved|reduced|increased|delivered|faster|success/.test(lower),
  };
}

function getBlendWeights(questionType) {
  switch (questionType) {
    case 'technical':
      return { contentQuality: 0.6, clarity: 0.58, technicalDepth: 0.68, confidence: 0.56 };
    case 'project':
      return { contentQuality: 0.62, clarity: 0.58, technicalDepth: 0.6, confidence: 0.58 };
    case 'behavioral':
      return { contentQuality: 0.6, clarity: 0.6, technicalDepth: 0.5, confidence: 0.62 };
    case 'hr':
      return { contentQuality: 0.58, clarity: 0.64, technicalDepth: 0.42, confidence: 0.64 };
    default:
      return { contentQuality: 0.6, clarity: 0.6, technicalDepth: 0.55, confidence: 0.58 };
  }
}

function buildFallbackScores({ question, transcript, profile }) {
  const lower = transcript.toLowerCase();
  const words = transcript
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
  const rawWords = transcript.split(/\s+/).filter(Boolean);
  const sentences = transcript.split(/[.!?]+/).filter((sentence) => sentence.trim()).length;
  const fillerWords = ['um', 'uh', 'like', 'actually', 'basically', 'youknow', 'so'];
  const hedgeWords = ['maybe', 'probably', 'kindof', 'sortof', 'guess', 'think'];
  const actionKeywords = ['built', 'designed', 'implemented', 'optimized', 'created', 'developed', 'led', 'improved'];
  const resultKeywords = ['result', 'impact', 'reduced', 'increased', 'improved', 'delivered', 'faster', 'scalable', 'reliable'];
  const structureKeywords = ['first', 'second', 'then', 'finally', 'because', 'therefore', 'specifically', 'overall'];
  const exampleKeywords = ['for example', 'for instance', 'in my project', 'i worked on', 'i built', 'i developed'];
  const tradeoffKeywords = ['tradeoff', 'trade-off', 'because', 'however', 'instead', 'compared', 'chose', 'decision'];
  const technicalKeywords = [
    profile?.strongestLanguage?.toLowerCase(),
    profile?.interestOfWork?.toLowerCase(),
    'performance',
    'architecture',
    'testing',
    'debug',
    'api',
    'database',
    'frontend',
    'backend',
    'react',
    'javascript',
    'typescript',
    'python',
    'java',
    'node',
    'sql',
    'component',
    'state',
    'cache',
  ].filter(Boolean);
  const questionKeywords = getQuestionKeywords(question);
  const questionType = classifyQuestion(question);
  const starSignals = detectStarSignals(transcript);

  const fillerCount = countMatches(words, fillerWords);
  const hedgeCount = countMatches(words, hedgeWords);
  const actionHits = countKeywordHits(lower, actionKeywords);
  const resultHits = countKeywordHits(lower, resultKeywords);
  const structureHits = countKeywordHits(lower, structureKeywords);
  const exampleHits = countKeywordHits(lower, exampleKeywords);
  const technicalHits = countKeywordHits(lower, technicalKeywords);
  const relevanceHits = countKeywordHits(lower, questionKeywords);
  const tradeoffHits = countKeywordHits(lower, tradeoffKeywords);
  const repeatedWordPenalty = countRepeatedWords(words) * 2;
  const directStartBonus = startsWithDirectAnswer(transcript) ? 5 : 0;
  const uniqueWordRatio = uniqueRatio(words);
  const brevityPenalty = rawWords.length < 12 ? 14 : rawWords.length < 25 ? 6 : 0;
  const fillerPenalty = fillerCount * 4 + hedgeCount * 3;
  const starCount = Object.values(starSignals).filter(Boolean).length;

  let confidence = 56 + actionHits * 4 + resultHits * 3 + Math.min(rawWords.length, 120) * 0.18;
  confidence += directStartBonus + starCount * 2;
  confidence -= fillerPenalty + brevityPenalty + repeatedWordPenalty;

  let clarity = 54 + sentences * 4 + structureHits * 5 + exampleHits * 3 + directStartBonus;
  clarity += uniqueWordRatio >= 0.72 ? 4 : 0;
  clarity -= fillerPenalty + brevityPenalty + repeatedWordPenalty + (rawWords.length > 180 ? 6 : 0);

  let technicalDepth = 38 + technicalHits * 8 + actionHits * 2 + resultHits * 2 + relevanceHits * 2 + tradeoffHits * 4;
  if (questionType === 'technical' || questionType === 'project') {
    technicalDepth += 8;
  }
  if (questionType === 'technical' && technicalHits === 0) {
    technicalDepth -= 16;
  }
  if (questionType === 'project' && tradeoffHits === 0 && technicalHits < 2) {
    technicalDepth -= 8;
  }
  if (questionType === 'hr') {
    technicalDepth = Math.max(35, technicalDepth - 10);
  }

  let contentQuality = 50 + relevanceHits * 5 + exampleHits * 6 + actionHits * 3 + resultHits * 4 + starCount * 3;
  contentQuality += Math.min(rawWords.length, 140) * 0.12 + directStartBonus;
  contentQuality -= fillerPenalty + brevityPenalty + repeatedWordPenalty;
  if (questionType === 'behavioral' || questionType === 'project') {
    contentQuality += resultHits > 0 ? 4 : -4;
  }
  if (relevanceHits === 0 && questionKeywords.length > 0) {
    contentQuality -= 10;
  }

  if (questionType === 'technical') {
    clarity += technicalHits > 1 ? 2 : -2;
    confidence += tradeoffHits > 0 ? 2 : 0;
  }

  if (questionType === 'behavioral') {
    contentQuality += starCount >= 3 ? 6 : starCount === 0 ? -6 : 0;
    clarity += starCount >= 3 ? 4 : 0;
  }

  if (questionType === 'hr') {
    confidence += rawWords.length >= 30 ? 4 : -2;
    clarity += exampleHits > 0 ? 2 : 0;
  }

  return {
    questionType,
    wordCount: rawWords.length,
    confidence: Math.round(Math.max(24, Math.min(97, confidence))),
    clarity: Math.round(Math.max(24, Math.min(96, clarity))),
    technicalDepth: Math.round(Math.max(28, Math.min(98, technicalDepth))),
    contentQuality: Math.round(Math.max(24, Math.min(96, contentQuality))),
    actionHits,
    resultHits,
    structureHits,
    exampleHits,
    technicalHits,
    relevanceHits,
    tradeoffHits,
    fillerCount,
    hedgeCount,
    repeatedWordPenalty,
    starCount,
  };
}

function buildFallbackStrengths(scores) {
  const strengths = [];

  if (scores.contentQuality >= 72) strengths.push('The answer stays relevant and covers the main point of the question.');
  if (scores.clarity >= 70) strengths.push('The answer is reasonably structured and easy to follow.');
  if (scores.technicalDepth >= 70) strengths.push('It includes useful technical reasoning or implementation detail.');
  if (scores.confidence >= 70) strengths.push('The tone shows ownership and confidence.');
  if (scores.exampleHits > 0) strengths.push('A concrete example makes the answer more credible.');
  if (scores.resultHits > 0) strengths.push('The answer mentions outcome or impact, which strengthens it.');
  if (scores.starCount >= 3) strengths.push('The answer follows a clear situation-action-result style.');

  const fallbackStrengths = [
    'The answer gives a usable starting response for the question.',
    'The response includes some role-related information.',
    'There is enough base content to coach into a stronger answer.',
  ];

  while (strengths.length < 3) {
    strengths.push(fallbackStrengths[strengths.length]);
  }

  return strengths.slice(0, 3);
}

function buildFallbackImprovements(scores) {
  const improvements = [];

  if (scores.wordCount < 25) improvements.push('Add more specific detail so the answer feels complete.');
  if (scores.exampleHits === 0) improvements.push('Include one concrete project or work example.');
  if (scores.resultHits === 0) improvements.push('Mention the result, impact, or measurable outcome.');
  if (scores.technicalHits === 0 && (scores.questionType === 'technical' || scores.questionType === 'project')) {
    improvements.push('Use more technical terminology and implementation detail.');
  }
  if (scores.tradeoffHits === 0 && scores.questionType === 'technical') {
    improvements.push('Explain why you chose the approach or what trade-offs you considered.');
  }
  if (scores.fillerCount > 1 || scores.hedgeCount > 1) improvements.push('Reduce filler and uncertain language to sound more direct.');
  if (scores.structureHits === 0 && scores.starCount < 2) improvements.push('Organize the answer with a clearer beginning, middle, and end.');

  const fallbackImprovements = [
    'Make the answer more specific to the selected question.',
    'Explain your exact contribution more clearly.',
    'End with a stronger summary of value or outcome.',
  ];

  while (improvements.length < 3) {
    improvements.push(fallbackImprovements[improvements.length]);
  }

  return improvements.slice(0, 3);
}

function buildFallbackReview(normalizedResult, scores) {
  const average = Math.round(
    (normalizedResult.contentQuality + normalizedResult.clarity + normalizedResult.technicalDepth + normalizedResult.confidence) / 4,
  );

  const qualityBand =
    average >= 80 ? 'strong' : average >= 65 ? 'good' : average >= 50 ? 'average' : 'weak';

  const topArea = [
    ['content quality', normalizedResult.contentQuality],
    ['clarity', normalizedResult.clarity],
    ['technical depth', normalizedResult.technicalDepth],
    ['confidence', normalizedResult.confidence],
  ].sort((a, b) => b[1] - a[1])[0][0];

  const lowArea = [
    ['content quality', normalizedResult.contentQuality],
    ['clarity', normalizedResult.clarity],
    ['technical depth', normalizedResult.technicalDepth],
    ['confidence', normalizedResult.confidence],
  ].sort((a, b) => a[1] - b[1])[0][0];

  const questionTypeNote =
    scores.questionType === 'technical'
      ? 'For this technical question, deeper implementation reasoning and explicit trade-offs would make the answer stronger.'
      : scores.questionType === 'project'
        ? 'For this project-style question, your exact contribution and measurable impact should be explained more clearly.'
        : scores.questionType === 'behavioral'
          ? 'A clearer situation-action-result flow would improve the answer.'
          : 'Adding a more specific example would make the answer more convincing.';

  return `This is a ${qualityBand} answer overall, with the strongest area in ${topArea}. The main area to improve is ${lowArea}. ${questionTypeNote}`;
}

function buildFallbackSuggestedAnswer(question, transcript, scores) {
  const trimmed = transcript.trim();

  if (!trimmed) {
    return 'Start with a direct answer, add one concrete example, explain your contribution, and end with the outcome.';
  }

  if (scores.questionType === 'technical') {
    return `A stronger answer to "${question}" should first state the solution directly, then explain the implementation approach, mention the key technical decision or trade-off, and finish with the performance or reliability outcome.`;
  }

  if (scores.questionType === 'project' || scores.questionType === 'behavioral') {
    return `A stronger answer to "${question}" should clearly explain the context, your responsibility, the action you took, and the measurable result or learning.`;
  }

  return `A stronger answer to "${question}" should be more specific, include one real example, and end with the value or outcome from your experience.`;
}

function roundAverage(total, count) {
  return count ? Math.round(total / count) : 0;
}

function buildFeedbackComparison(previousEntries, currentResult) {
  if (!previousEntries.length) {
    return {
      hasHistory: false,
      previousCount: 0,
      averages: null,
      deltas: null,
      overallTrend: 'Baseline',
      summary: 'This is the first saved feedback entry. Future answers will be compared against this baseline.',
      improvedAreas: [],
      droppedAreas: [],
      stableAreas: ['Confidence', 'Clarity', 'Technical Depth', 'Content Quality'],
    };
  }

  const averages = {
    confidence: roundAverage(previousEntries.reduce((sum, item) => sum + (item.confidence || 0), 0), previousEntries.length),
    clarity: roundAverage(previousEntries.reduce((sum, item) => sum + (item.clarity || 0), 0), previousEntries.length),
    technicalDepth: roundAverage(previousEntries.reduce((sum, item) => sum + (item.technicalDepth || 0), 0), previousEntries.length),
    contentQuality: roundAverage(previousEntries.reduce((sum, item) => sum + (item.contentQuality || 0), 0), previousEntries.length),
  };

  const deltas = {
    confidence: currentResult.confidence - averages.confidence,
    clarity: currentResult.clarity - averages.clarity,
    technicalDepth: currentResult.technicalDepth - averages.technicalDepth,
    contentQuality: currentResult.contentQuality - averages.contentQuality,
  };

  const labeledDeltas = [
    { label: 'Confidence', value: deltas.confidence },
    { label: 'Clarity', value: deltas.clarity },
    { label: 'Technical Depth', value: deltas.technicalDepth },
    { label: 'Content Quality', value: deltas.contentQuality },
  ];

  const improvedAreas = labeledDeltas.filter((item) => item.value >= 4).map((item) => item.label);
  const droppedAreas = labeledDeltas.filter((item) => item.value <= -4).map((item) => item.label);
  const stableAreas = labeledDeltas
    .filter((item) => item.value > -4 && item.value < 4)
    .map((item) => item.label);

  const averageDelta = (deltas.confidence + deltas.clarity + deltas.technicalDepth + deltas.contentQuality) / 4;
  const overallTrend = averageDelta >= 4
    ? 'Improving'
    : averageDelta <= -4
      ? 'Needs Improvement'
      : 'Consistent';

  let summary = `Compared with the last ${previousEntries.length} feedback records, the current answer is ${overallTrend.toLowerCase()}.`;

  if (improvedAreas.length) {
    summary += ` Improved areas: ${improvedAreas.join(', ')}.`;
  }

  if (droppedAreas.length) {
    summary += ` Areas needing more attention: ${droppedAreas.join(', ')}.`;
  }

  if (!improvedAreas.length && !droppedAreas.length) {
    summary += ' The overall performance is staying close to the recent average.';
  }

  return {
    hasHistory: true,
    previousCount: previousEntries.length,
    averages,
    deltas,
    overallTrend,
    summary,
    improvedAreas,
    droppedAreas,
    stableAreas,
  };
}

router.post('/analyze-answer', async (req, res) => {
  try {
    const { email, question, answerText, audioBase64, audioMimeType, profile } = req.body;

    if (!email || !question) {
      return res.status(400).json({
        message: 'Email and question are required.',
      });
    }

    let transcript = (answerText || '').trim();
    let inputMode = 'text';

    if (!transcript && audioBase64) {
      const normalizedBase64 = audioBase64.includes(',') ? audioBase64.split(',')[1] : audioBase64;
      const audioBuffer = Buffer.from(normalizedBase64, 'base64');
      transcript = await transcribeAudio({
        audioBuffer,
        mimeType: audioMimeType,
      });
      inputMode = 'voice';
    }

    if (!transcript) {
      return res.status(400).json({
        message: 'Provide either typed text or a voice recording.',
      });
    }

    const candidate = await Candidate.findOne({ email: email.trim().toLowerCase() });

    if (!candidate) {
      return res.status(404).json({
        message: 'Candidate not found.',
      });
    }

    const activeProfile = profile || candidate.profile;
    const aiResult = await analyzeAnswer({
      question,
      answer: transcript,
      profile: activeProfile,
    });
    const fallbackScores = buildFallbackScores({ question, transcript, profile: activeProfile });
    const weights = getBlendWeights(fallbackScores.questionType);

    const normalizedResult = {
      question,
      transcript,
      wordCount: fallbackScores.wordCount,
      contentQuality: blendScore(aiResult.contentQuality, fallbackScores.contentQuality, weights.contentQuality),
      clarity: blendScore(aiResult.clarity, fallbackScores.clarity, weights.clarity),
      technicalDepth: blendScore(aiResult.technicalDepth, fallbackScores.technicalDepth, weights.technicalDepth),
      confidence: blendScore(aiResult.confidence, fallbackScores.confidence, weights.confidence),
      overallReview: aiResult.overallReview || '',
      strengths: Array.isArray(aiResult.strengths) ? aiResult.strengths.slice(0, 3) : [],
      improvements: Array.isArray(aiResult.improvements) ? aiResult.improvements.slice(0, 3) : [],
      suggestedAnswer: aiResult.suggestedAnswer || '',
      inputMode,
    };

    normalizedResult.contentQuality = clampScore(normalizedResult.contentQuality, fallbackScores.contentQuality);
    normalizedResult.clarity = clampScore(normalizedResult.clarity, fallbackScores.clarity);
    normalizedResult.technicalDepth = clampScore(normalizedResult.technicalDepth, fallbackScores.technicalDepth);
    normalizedResult.confidence = clampScore(normalizedResult.confidence, fallbackScores.confidence);

    if (!normalizedResult.overallReview) {
      normalizedResult.overallReview = buildFallbackReview(normalizedResult, fallbackScores);
    }

    if (!normalizedResult.strengths.length) {
      normalizedResult.strengths = buildFallbackStrengths(fallbackScores);
    }

    if (!normalizedResult.improvements.length) {
      normalizedResult.improvements = buildFallbackImprovements(fallbackScores);
    }

    if (!normalizedResult.suggestedAnswer) {
      normalizedResult.suggestedAnswer = buildFallbackSuggestedAnswer(question, transcript, fallbackScores);
    }

    const previousFiveEntries = candidate.analysisHistory.slice(0, 5);
    normalizedResult.feedbackComparison = buildFeedbackComparison(previousFiveEntries, normalizedResult);

    candidate.analysisHistory.unshift({
      question: normalizedResult.question,
      transcript: normalizedResult.transcript,
      contentQuality: normalizedResult.contentQuality,
      clarity: normalizedResult.clarity,
      technicalDepth: normalizedResult.technicalDepth,
      confidence: normalizedResult.confidence,
      overallReview: normalizedResult.overallReview,
      strengths: normalizedResult.strengths,
      improvements: normalizedResult.improvements,
      suggestedAnswer: normalizedResult.suggestedAnswer,
      inputMode: normalizedResult.inputMode,
    });

    if (candidate.analysisHistory.length > 5) {
      candidate.analysisHistory = candidate.analysisHistory.slice(0, 5);
    }

    await candidate.save();

    return res.status(200).json({
      analysis: normalizedResult,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Unable to analyze the answer.',
    });
  }
});

module.exports = router;
