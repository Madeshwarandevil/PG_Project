function shuffleArray(items) {
  const array = [...items]

  for (let index = array.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[array[index], array[swapIndex]] = [array[swapIndex], array[index]]
  }

  return array
}

function fillTemplate(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? '')
}

function getExperienceTier(experience) {
  if (experience === 'Fresher' || experience === '0-1 years') return 'beginner'
  if (experience === '1-3 years') return 'intermediate'
  return 'advanced'
}

export function generateQuestions(details) {
  const values = {
    interestOfWork: details.interestOfWork,
    qualification: details.qualification,
    strongestLanguage: details.strongestLanguage,
    experience: details.experience,
  }

  const tier = getExperienceTier(details.experience)

  const commonPool = [
    'Why did you choose {interestOfWork} as your career focus?',
    'How does your {qualification} background help you in {interestOfWork}?',
    'Tell me about a project where you used {strongestLanguage} effectively.',
    'What are the strengths of {strongestLanguage} in modern development?',
    'How do you stay updated with trends in {interestOfWork}?',
    'What coding standards do you follow while writing {strongestLanguage} code?',
    'How do you debug a difficult issue in a {strongestLanguage} codebase?',
    'What makes a solution maintainable in {interestOfWork} projects?',
  ]

  const tierPools = {
    beginner: [
      'What core fundamentals should a fresher know before starting in {interestOfWork}?',
      'How would you explain your learning path in {strongestLanguage} so far?',
      'If you join as a fresher, how will you contribute in your first 3 months?',
      'What small real-world project would you build to prove your {interestOfWork} skills?',
    ],
    intermediate: [
      'Explain an end-to-end feature you delivered in {interestOfWork}.',
      'How do you balance speed and code quality in a live project?',
      'How do you review code and give feedback to teammates?',
      'Describe a production issue you solved using {strongestLanguage}.',
    ],
    advanced: [
      'How would you design a scalable architecture for a large {interestOfWork} platform?',
      'Explain a technical decision where you balanced business goals and engineering quality.',
      'How do you lead reliability and performance improvements in a mature product?',
      'How would you mentor a team working heavily with {strongestLanguage}?',
    ],
  }

  const extraPool = [
    'What challenge do you expect most in a {interestOfWork} interview?',
    'How would you explain a difficult {strongestLanguage} concept to a beginner?',
    'What part of your {qualification} has been most useful in practice?',
    'How do you estimate work for a new task or feature?',
    'Describe a mistake you made and what you learned from it as a {experience} candidate.',
    'How do you work with other team members to complete a feature successfully?',
  ]

  const selected = [
    ...shuffleArray(commonPool).slice(0, 3),
    ...shuffleArray(tierPools[tier]).slice(0, 2),
    ...shuffleArray(extraPool).slice(0, 2),
  ]

  const generated = shuffleArray(selected).map((template) => fillTemplate(template, values))

  return ['Tell me about yourself.', ...generated.slice(0, 6)]
}
