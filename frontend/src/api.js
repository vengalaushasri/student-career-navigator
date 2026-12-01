const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

function authHeaders(extra = {}) {
  const token = localStorage.getItem("cn_token");
  return {
    ...extra,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse(res, fallbackMsg) {
  if (!res.ok) {
    let message = fallbackMsg;
    try {
      const data = await res.json();
      if (data?.message) message = data.message;
    } catch {
      // ignore non-JSON error bodies
    }
    throw new Error(message);
  }
  if (res.status === 204) return null;
  return res.json();
}

// Auth
export async function loginUser(credentials) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
  });
  return handleResponse(res, "Login failed");
}

export async function registerUser(payload) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res, "Registration failed");
}

// Students
export async function fetchStudents() {
  const res = await fetch(`${API_BASE}/students`, { headers: authHeaders() });
  return handleResponse(res, "Failed to load students");
}

export async function createStudent(student) {
  const res = await fetch(`${API_BASE}/students`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(student),
  });
  return handleResponse(res, "Failed to create student");
}

export async function addSkillToStudent(studentId, skillId) {
  const res = await fetch(`${API_BASE}/students/${studentId}/skills/${skillId}`, {
    method: "POST",
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to add skill to student");
}

export async function removeSkillFromStudent(studentId, skillId) {
  const res = await fetch(`${API_BASE}/students/${studentId}/skills/${skillId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to remove skill from student");
}

export const addStudentSkill = addSkillToStudent;
export const removeStudentSkill = removeSkillFromStudent;

// Student Profile & AI Career Guidance
export async function fetchStudentProfile(studentId) {
  const res = await fetch(`${API_BASE}/students/${studentId}/profile`, {
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to load student profile");
}

export async function updateStudentProfile(studentId, profile) {
  const res = await fetch(`${API_BASE}/students/${studentId}/profile`, {
    method: "PUT",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(profile),
  });
  return handleResponse(res, "Failed to save student profile");
}

export async function fetchAiCareerGuidance(studentId) {
  const res = await fetch(`${API_BASE}/students/${studentId}/ai-guidance`, {
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to generate AI career guidance");
}

// Careers & Skills
export async function fetchCareers() {
  const res = await fetch(`${API_BASE}/careers`, { headers: authHeaders() });
  return handleResponse(res, "Failed to load careers");
}

export async function createCareer(career) {
  const res = await fetch(`${API_BASE}/careers`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(career),
  });
  return handleResponse(res, "Failed to create career");
}

export async function updateCareer(id, career) {
  const res = await fetch(`${API_BASE}/careers/${id}`, {
    method: "PUT",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(career),
  });
  return handleResponse(res, "Failed to update career");
}

export async function deleteCareer(id) {
  const res = await fetch(`${API_BASE}/careers/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to delete career");
}

export async function addCareerSkill(careerId, skillId) {
  const res = await fetch(`${API_BASE}/careers/${careerId}/skills/${skillId}`, {
    method: "POST",
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to add skill to career");
}

export async function removeCareerSkill(careerId, skillId) {
  const res = await fetch(`${API_BASE}/careers/${careerId}/skills/${skillId}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to remove skill from career");
}

export async function matchCareers(skillIds) {
  const res = await fetch(`${API_BASE}/careers/match`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(skillIds),
  });
  return handleResponse(res, "Failed to match careers");
}

export async function fetchSkills() {
  const res = await fetch(`${API_BASE}/skills`, { headers: authHeaders() });
  return handleResponse(res, "Failed to load skills");
}

export async function createSkill(skill) {
  const res = await fetch(`${API_BASE}/skills`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(skill),
  });
  return handleResponse(res, "Failed to create skill");
}

export async function updateSkill(id, skill) {
  const res = await fetch(`${API_BASE}/skills/${id}`, {
    method: "PUT",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(skill),
  });
  return handleResponse(res, "Failed to update skill");
}

export async function deleteSkill(id) {
  const res = await fetch(`${API_BASE}/skills/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to delete skill");
}

// India Student Career Navigator Endpoints
export async function fetchPathways(stage = "ALL") {
  const res = await fetch(`${API_BASE}/navigator/pathways?stage=${encodeURIComponent(stage)}`, {
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to load education pathways");
}

export async function fetchSchemes(state = "ALL") {
  const res = await fetch(`${API_BASE}/navigator/schemes?state=${encodeURIComponent(state)}`, {
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to load government schemes");
}

export async function fetchEligibleSchemes(studentId, state = "") {
  const query = state ? `?state=${encodeURIComponent(state)}` : "";
  const res = await fetch(`${API_BASE}/navigator/eligible-schemes/${studentId}${query}`, {
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to evaluate scheme eligibility");
}

export async function fetchColleges({ city = "", type = "ALL", maxBudget = "" } = {}) {
  const params = new URLSearchParams();
  if (city) params.set("city", city);
  if (type) params.set("type", type);
  if (maxBudget) params.set("maxBudget", maxBudget);
  const res = await fetch(`${API_BASE}/navigator/colleges?${params.toString()}`, {
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to load colleges");
}

export async function fetchResources(freeOnly = false) {
  const res = await fetch(`${API_BASE}/navigator/resources?freeOnly=${freeOnly}`, {
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to load learning resources");
}

export async function fetchBudgetAnalysis(studentId, includeHostel = false) {
  const res = await fetch(
    `${API_BASE}/navigator/budget-analysis/${studentId}?includeHostel=${includeHostel}`,
    { headers: authHeaders() }
  );
  return handleResponse(res, "Failed to analyze budget");
}

export async function fetchRoadmap(studentId) {
  const res = await fetch(`${API_BASE}/navigator/roadmap/${studentId}`, {
    headers: authHeaders(),
  });
  return handleResponse(res, "Failed to load roadmap");
}

export async function generateRoadmap(studentId, career) {
  const res = await fetch(
    `${API_BASE}/navigator/roadmap/${studentId}/generate?career=${encodeURIComponent(career)}`,
    { method: "POST", headers: authHeaders() }
  );
  return handleResponse(res, "Failed to generate roadmap");
}

export async function updateRoadmapStepStatus(stepId, status) {
  const res = await fetch(
    `${API_BASE}/navigator/roadmap/step/${stepId}/status?status=${encodeURIComponent(status)}`,
    { method: "PATCH", headers: authHeaders() }
  );
  return handleResponse(res, "Failed to update step status");
}

export const fetchStudentRoadmap = fetchRoadmap;
export const generateStudentRoadmap = generateRoadmap;
export const updateStepStatus = updateRoadmapStepStatus;
