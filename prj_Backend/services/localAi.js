const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen3:4b';
const WHISPER_TRANSCRIBE_URL = process.env.WHISPER_TRANSCRIBE_URL || '';

const QUESTION_TYPE_GUIDANCE = {
  technical: [
    'Focus strongly on technical correctness, implementation detail, design choices, debugging approach, trade-offs, scalability, and terminology accuracy.',
    'Reduce technicalDepth if the answer stays generic, avoids implementation detail, or does not explain why a solution was chosen.',
    'Reward answers that mention tools, APIs, architecture, performance, testing, debugging, edge cases, or measurable engineering outcomes.',
  ],
  project: [
    'Focus on ownership, problem statement, candidate contribution, technology used, execution detail, challenges handled, and measurable impact.',
    'Reduce contentQuality if the answer describes only the team work and not the candidate contribution.',
    'Reward answers that explain what was built, how it was built, why it mattered, and what result was achieved.',
  ],
  behavioral: [
    'Focus on situation, responsibility, action, collaboration, decision-making, and outcome.',
    'Reduce clarity if the answer jumps around without a clear story flow.',
    'Reward answers that naturally follow a STAR-like structure and show ownership plus learning.',
  ],
  hr: [
    'Focus on self-presentation, role fit, clarity, confidence, relevance, and professional tone.',
    'Do not over-penalize missing technical detail unless the question explicitly asks for it.',
    'Reward direct answers that connect experience, motivation, strengths, and suitability for the role.',
  ],
  general: [
    'Focus on relevance, specificity, structure, examples, and professional communication.',
    'Reward answers that are direct, complete, and easy to follow.',
  ],
};

function extractJson(content) {
  const startIndex = content.indexOf('{');
  const endIndex = content.lastIndexOf('}');

  if (startIndex === -1 || endIndex === -1) {
    throw new Error('Local AI response did not return valid JSON.');
  }

  return JSON.parse(content.slice(startIndex, endIndex + 1));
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

function summarizeProfile(profile = {}) {
  return {
    interestOfWork: profile.interestOfWork || 'Not provided',
    qualification: profile.qualification || 'Not provided',
    strongestLanguage: profile.strongestLanguage || 'Not provided',
    experience: profile.experience || 'Not provided',
  };
}

function buildEvaluationPrompt({ question, answer, profile }) {
  const questionType = classifyQuestion(question);
  const typeGuidance = QUESTION_TYPE_GUIDANCE[questionType] || QUESTION_TYPE_GUIDANCE.general;
  const wordCount = answer.split(/\s+/).filter(Boolean).length;

  return [
    'You are an experienced interview panel evaluator producing calibrated scores for a job interview answer.',
    'Your evaluation must be strict, realistic, and useful for coaching.',
    'Return JSON only. Do not include markdown, headings, code fences, or explanation outside JSON.',
    `Question type: ${questionType}.`,
    `Answer word count: ${wordCount}.`,
    `Candidate profile: ${JSON.stringify(summarizeProfile(profile))}`,
    `Interview question: ${question}`,
    `Candidate answer: ${answer}`,
    '',
    'Global scoring rules:',
    '- Scores must be integers from 1 to 100.',
    '- Never return 0 unless the answer is empty, which it is not here.',
    '- Avoid inflated scoring. A generic answer should usually stay below 65.',
    '- Give 85+ only when the answer is specific, relevant, well-structured, and convincingly detailed.',
    '- Penalize vagueness, repetition, weak relevance, filler-heavy language, and missing examples.',
    '- Reward directness, ownership, concrete examples, technical precision when relevant, and measurable impact.',
    '- If the answer is short, generic, or only partially relevant, lower contentQuality and clarity.',
    '- If the answer sounds confident but lacks substance, confidence may be moderate while contentQuality stays lower.',
    '- For non-technical questions, technicalDepth can be moderate, but it should still reflect substance and depth of explanation.',
    '',
    'Question-type guidance:',
    ...typeGuidance.map((line) => `- ${line}`),
    '',
    'Field definitions:',
    '- contentQuality: relevance, completeness, specificity, evidence, and example quality.',
    '- clarity: structure, flow, conciseness, readability, and low filler/repetition.',
    '- technicalDepth: correctness, problem-solving depth, implementation detail, trade-offs, or concrete reasoning depth.',
    '- confidence: ownership, decisiveness, professional tone, and delivery strength in the wording.',
    '',
    'Text output rules:',
    '- overallReview must be exactly 2 sentences.',
    '- strengths must contain exactly 3 short strings, each specific and non-repetitive.',
    '- improvements must contain exactly 3 short strings, each actionable and non-repetitive.',
    '- suggestedAnswer must be 4 to 8 sentences, stronger than the original, and directly answer the same question.',
    '',
    'Return exactly this JSON shape:',
    '{"contentQuality": 0, "clarity": 0, "technicalDepth": 0, "confidence": 0, "overallReview": "", "strengths": ["", "", ""], "improvements": ["", "", ""], "suggestedAnswer": ""}',
  ].join('\n');
}

async function transcribeAudio({ audioBuffer, mimeType }) {
  if (!WHISPER_TRANSCRIBE_URL) {
    const error = new Error(
      'WHISPER_TRANSCRIBE_URL is not configured. Start your local Whisper server and set this backend environment variable.',
    );
    error.statusCode = 503;
    throw error;
  }

  const extension = mimeType && mimeType.includes('webm') ? 'webm' : 'wav';
  const formData = new FormData();
  const audioBlob = new Blob([audioBuffer], { type: mimeType || 'audio/webm' });

  formData.append('file', audioBlob, `answer.${extension}`);

  const response = await fetch(WHISPER_TRANSCRIBE_URL, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || data.message || 'Voice transcription failed in local Whisper.');
    error.statusCode = response.status;
    throw error;
  }

  return data.text || data.transcript || '';
}

async function analyzeAnswer({ question, answer, profile }) {
  const prompt = buildEvaluationPrompt({ question, answer, profile });

  const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false,
      format: 'json',
      options: {
        temperature: 0.1,
        top_p: 0.85,
        num_predict: 650,
        repeat_penalty: 1.15,
      },
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.error || 'Unable to reach local Ollama analysis service.');
    error.statusCode = response.status;
    throw error;
  }

  return extractJson(data.response || '{}');
}

module.exports = {
  analyzeAnswer,
  transcribeAudio,
};
