import React, { useEffect, useState } from "react";
import { fetchStudentProfile, updateStudentProfile } from "../api";

const STEPS = [
  "1. Academics & Exams",
  "2. Strengths & Goals",
  "3. Location & Mode",
  "4. Income & Budget (₹)",
];

const EXAM_SUGGESTIONS_BY_STAGE = {
  "10th": ["TS POLYCET", "APRJC / TSRJC", "NTSE / Olympiads", "ITI Entrance"],
  "Intermediate (12th)": ["TS EAPCET", "JEE Main / Advanced", "NEET UG", "CUET UG", "CLAT / IPMAT"],
  "Diploma / Polytechnic": ["TS ECET", "GATE (Later)", "SSC JE"],
  "ITI": ["Apprenticeship / NCVT", "TS ECET"],
  "Undergraduate": ["GATE", "CAT / ICET", "TSPSC / UPSC", "SSC CGL", "GRE / IELTS"],
  "Postgraduate": ["UGC NET / CSIR NET", "GATE", "TSPSC / UPSC"],
};

const WORK_STYLES = [
  { id: "ANALYTICAL", label: "Analytical & Problem-Solving (Math, Data, Logic)" },
  { id: "BUILDER", label: "Builder & Hands-On (Coding, Engineering, Lab Work)" },
  { id: "CREATIVE", label: "Creative & Design-Driven (UI/UX, Media, Writing)" },
  { id: "PEOPLE", label: "People, Teaching & Leadership (Management, Public Service)" },
];

const INCOME_PRESETS = [
  { label: "Below ₹1.5 Lakh / yr", value: 150000 },
  { label: "₹2.0 Lakh / yr (ePASS Limit)", value: 200000 },
  { label: "₹2.5 Lakh / yr (NSP Limit)", value: 250000 },
  { label: "₹5.0 Lakh / yr", value: 500000 },
  { label: "₹8.0 Lakh / yr (EWS/AICTE)", value: 800000 },
];

const BUDGET_PRESETS = [
  { label: "Up to ₹20,000 / yr", value: 20000 },
  { label: "Up to ₹50,000 / yr", value: 50000 },
  { label: "Up to ₹1,00,000 / yr", value: 100000 },
  { label: "Up to ₹2,00,000 / yr", value: 200000 },
];

export default function StudentOnboardingWizard({ student, onProfileSaved }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    age: "",
    currentQualification: "",
    boardOrUniversity: "",
    academicScore: "",
    stream: "",
    preferredSubjects: "",
    targetCompetitiveExams: "",
    workStyleStrength: "",
    interestsAndPassions: "",
    preferredDomains: "",
    careerGoalType: "UNDECIDED",
    homeState: "Telangana",
    preferredCity: "",
    annualFamilyIncomeInr: "",
    annualBudgetInr: "",
    willingToRelocate: true,
    learningMode: "HYBRID",
    socialCategory: "",
    additionalNotes: "",
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!student?.id) return;
    setLoading(true);
    setStatusMsg("");
    setErrorMsg("");
    fetchStudentProfile(student.id)
      .then((data) => {
        setForm({
          age: data.age ?? "",
          currentQualification: data.currentQualification ?? "",
          boardOrUniversity: data.boardOrUniversity ?? "",
          academicScore: data.academicScore ?? "",
          stream: data.stream ?? "",
          preferredSubjects: data.preferredSubjects ?? "",
          targetCompetitiveExams: data.targetCompetitiveExams ?? "",
          workStyleStrength: data.workStyleStrength ?? "",
          interestsAndPassions: data.interestsAndPassions ?? "",
          preferredDomains: data.preferredDomains ?? "",
          careerGoalType: data.careerGoalType || "UNDECIDED",
          homeState: data.homeState || "Telangana",
          preferredCity: data.preferredCity ?? "",
          annualFamilyIncomeInr: data.annualFamilyIncomeInr ?? "",
          annualBudgetInr: data.annualBudgetInr ?? "",
          willingToRelocate: data.willingToRelocate ?? true,
          learningMode: data.learningMode || "HYBRID",
          socialCategory: data.socialCategory ?? "",
          additionalNotes: data.additionalNotes ?? "",
        });
      })
      .catch((err) => setErrorMsg(err.message))
      .finally(() => setLoading(false));
  }, [student?.id]);

  if (!student) return null;

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleExamChip = (exam) => {
    const current = (form.targetCompetitiveExams || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some((e) => e.toLowerCase() === exam.toLowerCase());
    const next = exists
      ? current.filter((e) => e.toLowerCase() !== exam.toLowerCase())
      : [...current, exam];
    handleChange("targetCompetitiveExams", next.join(", "));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");
    setErrorMsg("");
    try {
      const payload = {
        ...form,
        age: form.age === "" ? null : Number(form.age),
        annualFamilyIncomeInr:
          form.annualFamilyIncomeInr === "" ? null : Number(form.annualFamilyIncomeInr),
        annualBudgetInr:
          form.annualBudgetInr === "" ? null : Number(form.annualBudgetInr),
      };
      const saved = await updateStudentProfile(student.id, payload);
      setStatusMsg("Profile saved! AI guidance, budget planner, and scholarship eligibility are now updated.");
      if (onProfileSaved) onProfileSaved(saved);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const stageExams = EXAM_SUGGESTIONS_BY_STAGE[form.currentQualification] || [
    "TS EAPCET",
    "JEE Main",
    "CUET UG",
    "GATE",
    "TSPSC / SSC",
  ];

  const trackedFields = [
    form.currentQualification,
    form.stream,
    form.academicScore,
    form.workStyleStrength,
    form.preferredDomains,
    form.homeState,
    form.annualFamilyIncomeInr,
    form.annualBudgetInr,
  ];
  const filledCount = trackedFields.filter((v) => v !== "" && v !== null && v !== undefined).length;
  const completionPct = Math.round((filledCount / trackedFields.length) * 100);

  return (
    <div style={cardBox}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
        <div>
          <h3 style={{ margin: 0, color: "#0f172a" }}>Student Profile & Requirement Analysis</h3>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>
            Tailor career matches, entrance pathways, and scholarship eligibility for <strong>{student.name}</strong>.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: completionPct >= 75 ? "#059669" : "#d97706" }}>
            {completionPct}% Complete
          </span>
          <span style={badgeBlue}>Step {step + 1} of {STEPS.length}</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{ height: 6, background: "#e2e8f0", borderRadius: 999, marginTop: 10, overflow: "hidden" }}>
        <div
          style={{
            width: `${completionPct}%`,
            height: "100%",
            background: completionPct >= 75 ? "#10b981" : "#2563eb",
            transition: "width 0.3s ease",
          }}
        />
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            style={{
              padding: "8px 14px",
              borderRadius: 8,
              border: idx === step ? "2px solid #2563eb" : "1px solid #cbd5e1",
              background: idx === step ? "#eff6ff" : "#f8fafc",
              color: idx === step ? "#1e40af" : "#475569",
              fontWeight: idx === step ? 600 : 400,
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <p style={{ color: "#64748b", marginTop: 16 }}>Loading profile...</p>
      ) : (
        <form onSubmit={handleSave} style={{ marginTop: 16 }}>
          {step === 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={gridStyle}>
                <label style={labelStyle}>
                  Age
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="e.g., 18"
                    value={form.age}
                    onChange={(e) => handleChange("age", e.target.value.replace(/\D/g, ""))}
                    style={inputStyle}
                  />
                </label>
                <label style={labelStyle}>
                  Current Qualification / Stage
                  <select
                    value={form.currentQualification}
                    onChange={(e) => handleChange("currentQualification", e.target.value)}
                    style={inputStyle}
                  >
                    <option value="">Select qualification...</option>
                    <option value="10th">10th Standard (SSC / CBSE)</option>
                    <option value="Intermediate (12th)">Intermediate / 10+2</option>
                    <option value="Diploma / Polytechnic">Diploma / Polytechnic</option>
                    <option value="ITI">ITI / Vocational</option>
                    <option value="Undergraduate">Undergraduate (B.Tech / B.Sc / B.Com / BA)</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </label>
                <label style={labelStyle}>
                  Stream / Branch
                  <input
                    type="text"
                    placeholder="e.g., MPC, BiPC, MEC, CEC, CSE"
                    value={form.stream}
                    onChange={(e) => handleChange("stream", e.target.value)}
                    style={inputStyle}
                  />
                </label>
                <label style={labelStyle}>
                  Board / University
                  <input
                    type="text"
                    placeholder="e.g., TS BIE, CBSE, JNTUH, OU"
                    value={form.boardOrUniversity}
                    onChange={(e) => handleChange("boardOrUniversity", e.target.value)}
                    style={inputStyle}
                  />
                </label>
                <label style={labelStyle}>
                  Academic Score (% or CGPA)
                  <input
                    type="text"
                    placeholder="e.g., 85% or 8.4 CGPA"
                    value={form.academicScore}
                    onChange={(e) => handleChange("academicScore", e.target.value)}
                    style={inputStyle}
                  />
                </label>
                <label style={labelStyle}>
                  Preferred Subjects
                  <input
                    type="text"
                    placeholder="e.g., Mathematics, Coding, Biology"
                    value={form.preferredSubjects}
                    onChange={(e) => handleChange("preferredSubjects", e.target.value)}
                    style={inputStyle}
                  />
                </label>
              </div>

              {/* Stage-aware Competitive Exam Quick Chips */}
              <div style={{ background: "#f8fafc", padding: 12, borderRadius: 10, border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#334155", marginBottom: 8 }}>
                  Target Entrance / Competitive Exams {form.currentQualification ? `(Recommended for ${form.currentQualification})` : ""}:
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                  {stageExams.map((exam) => {
                    const active = (form.targetCompetitiveExams || "").toLowerCase().includes(exam.toLowerCase());
                    return (
                      <button
                        key={exam}
                        type="button"
                        onClick={() => toggleExamChip(exam)}
                        style={{
                          padding: "5px 11px",
                          borderRadius: 999,
                          fontSize: 12,
                          fontWeight: 600,
                          border: active ? "1px solid #2563eb" : "1px solid #cbd5e1",
                          background: active ? "#2563eb" : "#fff",
                          color: active ? "#fff" : "#334155",
                          cursor: "pointer",
                        }}
                      >
                        {active ? "✓ " : "+ "}{exam}
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  placeholder="Or type exams (e.g., TS EAPCET, JEE Main, GATE)"
                  value={form.targetCompetitiveExams}
                  onChange={(e) => handleChange("targetCompetitiveExams", e.target.value)}
                  style={{ ...inputStyle, width: "100%", boxSizing: "border-box" }}
                />
              </div>
            </div>
          )}

          {step === 1 && (
            <div style={gridStyle}>
              <label style={labelStyle}>
                Primary Career Goal
                <select
                  value={form.careerGoalType}
                  onChange={(e) => handleChange("careerGoalType", e.target.value)}
                  style={inputStyle}
                >
                  <option value="UNDECIDED">Confused / Need Career Guidance</option>
                  <option value="HIGHER_EDUCATION">Pursue Higher Education (Degree / PG)</option>
                  <option value="EARLY_EARNING">Start Earning Early (Diploma / Job-oriented)</option>
                  <option value="PRIVATE_JOB">Private Sector / Tech / Corporate Job</option>
                  <option value="GOVT_JOB">Government Job / Competitive Exams</option>
                  <option value="ENTREPRENEURSHIP">Start a Business / Entrepreneurship</option>
                </select>
              </label>
              <label style={labelStyle}>
                Work Style & Natural Strength Assessment
                <select
                  value={form.workStyleStrength}
                  onChange={(e) => handleChange("workStyleStrength", e.target.value)}
                  style={inputStyle}
                >
                  <option value="">Select what fits you best...</option>
                  {WORK_STYLES.map((ws) => (
                    <option key={ws.id} value={ws.label}>{ws.label}</option>
                  ))}
                </select>
              </label>
              <label style={{ ...labelStyle, gridColumn: "1 / -1" }}>
                Preferred Career Domains
                <input
                  type="text"
                  placeholder="e.g., Software Development, Data Analytics, Healthcare, Civil Services"
                  value={form.preferredDomains}
                  onChange={(e) => handleChange("preferredDomains", e.target.value)}
                  style={inputStyle}
                />
              </label>
              <label style={{ ...labelStyle, gridColumn: "1 / -1" }}>
                Interests, Strengths & Passions
                <textarea
                  rows={3}
                  placeholder="What do you enjoy learning, solving, or building?"
                  value={form.interestsAndPassions}
                  onChange={(e) => handleChange("interestsAndPassions", e.target.value)}
                  style={inputStyle}
                />
              </label>
            </div>
          )}

          {step === 2 && (
            <div style={gridStyle}>
              <label style={labelStyle}>
                Home State (for State Scholarship Matching)
                <select
                  value={form.homeState}
                  onChange={(e) => handleChange("homeState", e.target.value)}
                  style={inputStyle}
                >
                  <option value="Telangana">Telangana</option>
                  <option value="Andhra Pradesh">Andhra Pradesh</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Maharashtra">Maharashtra</option>
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Other Indian State">Other Indian State</option>
                </select>
              </label>
              <label style={labelStyle}>
                Preferred Study City / District
                <input
                  type="text"
                  placeholder="e.g., Hyderabad, Warangal, Karimnagar"
                  value={form.preferredCity}
                  onChange={(e) => handleChange("preferredCity", e.target.value)}
                  style={inputStyle}
                />
              </label>
              <label style={labelStyle}>
                Preferred Learning Mode
                <select
                  value={form.learningMode}
                  onChange={(e) => handleChange("learningMode", e.target.value)}
                  style={inputStyle}
                >
                  <option value="OFFLINE">Offline (Regular College)</option>
                  <option value="HYBRID">Hybrid (College + Online Skills)</option>
                  <option value="ONLINE">Online / Distance Learning</option>
                </select>
              </label>
              <label style={{ ...labelStyle, flexDirection: "row", alignItems: "center", gap: 8, marginTop: 22 }}>
                <input
                  type="checkbox"
                  checked={!!form.willingToRelocate}
                  onChange={(e) => handleChange("willingToRelocate", e.target.checked)}
                />
                Willing to relocate for quality college/job
              </label>
            </div>
          )}

          {step === 3 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {/* Annual Family Income for Scholarship Eligibility */}
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#166534", marginBottom: 6 }}>
                  1. Annual Family Income (Used to verify Government Scholarship & Fee Reimbursement eligibility)
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                  {INCOME_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => handleChange("annualFamilyIncomeInr", preset.value)}
                      style={{
                        padding: "5px 11px",
                        borderRadius: 999,
                        border: Number(form.annualFamilyIncomeInr) === preset.value ? "2px solid #059669" : "1px solid #86efac",
                        background: Number(form.annualFamilyIncomeInr) === preset.value ? "#059669" : "#fff",
                        color: Number(form.annualFamilyIncomeInr) === preset.value ? "#fff" : "#065f46",
                        cursor: "pointer",
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div style={gridStyle}>
                  <label style={labelStyle}>
                    Exact Annual Family Income (₹ INR)
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="e.g., 180000"
                      value={form.annualFamilyIncomeInr}
                      onChange={(e) => handleChange("annualFamilyIncomeInr", e.target.value.replace(/\D/g, ""))}
                      style={inputStyle}
                    />
                  </label>
                  <label style={labelStyle}>
                    Social Category (for Telangana ePASS / NSP matching)
                    <select
                      value={form.socialCategory}
                      onChange={(e) => handleChange("socialCategory", e.target.value)}
                      style={inputStyle}
                    >
                      <option value="">General / Prefer not to say</option>
                      <option value="General / EWS">General / EWS</option>
                      <option value="OBC / BC">OBC / BC</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                      <option value="Minority">Minority</option>
                    </select>
                  </label>
                </div>
              </div>

              {/* Annual Out-of-Pocket Education Budget */}
              <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: 14 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#1e40af", marginBottom: 6 }}>
                  2. Out-of-Pocket Annual Education Budget (How much your family can afford per year for fees)
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                  {BUDGET_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => handleChange("annualBudgetInr", preset.value)}
                      style={{
                        padding: "5px 11px",
                        borderRadius: 999,
                        border: Number(form.annualBudgetInr) === preset.value ? "2px solid #2563eb" : "1px solid #93c5fd",
                        background: Number(form.annualBudgetInr) === preset.value ? "#2563eb" : "#fff",
                        color: Number(form.annualBudgetInr) === preset.value ? "#fff" : "#1e40af",
                        cursor: "pointer",
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div style={gridStyle}>
                  <label style={labelStyle}>
                    Annual Education Fee Budget (₹ INR)
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="e.g., 50000"
                      value={form.annualBudgetInr}
                      onChange={(e) => handleChange("annualBudgetInr", e.target.value.replace(/\D/g, ""))}
                      style={inputStyle}
                    />
                  </label>
                  <label style={labelStyle}>
                    Financial / Hostel Notes (Optional)
                    <input
                      type="text"
                      placeholder="e.g., Need hostel fee support or merit scholarship"
                      value={form.additionalNotes}
                      onChange={(e) => handleChange("additionalNotes", e.target.value)}
                      style={inputStyle}
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {errorMsg && <p style={{ color: "#dc2626", fontSize: 13, marginTop: 12 }}>{errorMsg}</p>}
          {statusMsg && <p style={{ color: "#059669", fontSize: 13, marginTop: 12, fontWeight: 600 }}>{statusMsg}</p>}

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18 }}>
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              style={secondaryBtn}
            >
              Previous
            </button>
            <div style={{ display: "flex", gap: 10 }}>
              {step < STEPS.length - 1 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                  style={outlineBtn}
                >
                  Next Step →
                </button>
              )}
              <button type="submit" disabled={saving} style={primaryBtn}>
                {saving ? "Saving..." : "Save Student Profile"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}

const cardBox = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20, marginBottom: 20 };
const badgeBlue = { fontSize: 12, background: "#eff6ff", color: "#1d4ed8", padding: "4px 10px", borderRadius: 999, fontWeight: 600 };
const gridStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 };
const labelStyle = { display: "flex", flexDirection: "column", gap: 6, fontSize: 13, fontWeight: 500, color: "#334155" };
const inputStyle = {
  padding: "8px 10px",
  borderRadius: 8,
  border: "1px solid #cbd5e1",
  fontSize: 14,
  fontFamily: "inherit",
  color: "#0f172a",
  backgroundColor: "#ffffff",
};
const primaryBtn = { padding: "8px 18px", borderRadius: 8, border: "none", background: "#2563eb", color: "#fff", fontWeight: 600, cursor: "pointer" };
const outlineBtn = { padding: "8px 16px", borderRadius: 8, border: "1px solid #2563eb", background: "#eff6ff", color: "#1d4ed8", fontWeight: 600, cursor: "pointer" };
const secondaryBtn = { padding: "8px 16px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" };