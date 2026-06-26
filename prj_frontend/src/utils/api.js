const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || 'Request failed.')
  }

  return data
}

export async function signupCandidate(payload) {
  return request('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function loginCandidate(payload) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function fetchCandidateProfile(email) {
  return request(`/api/profile/${encodeURIComponent(email)}`)
}

export async function saveCandidateProfile(email, payload) {
  return request(`/api/profile/${encodeURIComponent(email)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function analyzeCandidateAnswer(payload) {
  return request('/api/ai/analyze-answer', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
