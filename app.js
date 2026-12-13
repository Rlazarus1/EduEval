/**
 * ============================================================
 *  EduEval Pro — APPLICATION LOGIC
 *  app.js
 * ============================================================
 */

const APP_CONFIG = {
  shortName: "EduEval",
  academicYear: "AY 2025-26",
  semester: "Sem IV",
  department: "Computer Science & Engineering",
  division: "A",
  faculty: {
    initials: "EV",
    name: "EduEval User",
    role: "Portal",
    dept: "EduEval"
  }
};

const APP_STUDENTS = [];

const DEFAULT_SUBJECTS = [
  { code: "General Knowledge", name: "General Knowledge" },
  { code: "CSE-301", name: "Data Structures" },
  { code: "CSE-304", name: "Operating Systems" },
  { code: "CSE-305L", name: "DBMS Lab" },
  { code: "CSE-307", name: "Computer Networks" }
];

function questionCountForExam(examId) {
  return state.questions.filter((q) => Number(q.exam_id) === Number(examId)).length;
}

function sumMarksForExam(examId) {
  return state.questions
    .filter((q) => Number(q.exam_id) === Number(examId))
    .reduce((s, q) => s + (Number(q.marks) || 1), 0);
}

function getSubjectName(code) {
  const s = state.subjects.find((x) => x.code === code);
  return s ? s.name : (code || "");
}

function examSubjectName(exam) {
  if (!exam) return "";
  return exam.subjectName || getSubjectName(exam.subject || "");
}

function getExamTitle(examId) {
  const e = state.exams.find((x) => Number(x.id) === Number(examId));
  return e && e.title ? e.title : `#${examId}`;
}

function buildSessionQuestions(rawQs) {
  const list = Array.isArray(rawQs) ? rawQs : [];
  return list.map((q) => {
    const opts = q.options || {};
    const optionList = [opts.A, opts.B, opts.C, opts.D].map((x) => (x == null ? "" : String(x)));
    return {
      id: q.id,
      text: q.question_text || "",
      options: optionList,
      correct_option: String((q.correct_option || "A")).toUpperCase().slice(0, 1),
      marks: Number(q.marks) || 1
    };
  });
}

function normalizeUserId(user) {
  if (!user) return null;
  return user.id != null ? user.id : null;
}

function getResultRecordsMap() {
  const records = Array.isArray(state.results) ? state.results : [];
  const map = {};
  records.forEach((r) => {
    const examId = Number(r.exam_id);
    if (!map[examId]) map[examId] = [];
    map[examId].push(r);
  });
  return map;
}

const state = {
  currentUser: null,
  exams: [],
  questions: [],
  results: [],
  users: [],
  currentExam: null,
  answers: {},
  pendingExamId: null,
  session: {
    examId: null,
    currentExam: null,
    questionList: [],
    currentQuestionIndex: 0,
    answers: {},
    timerInterval: null,
    secondsLeft: 0
  },
  draftQuestions: [],
  currentPage: "dashboard",
  auth: { user: null, role: null },
  config: APP_CONFIG,
  subjects: DEFAULT_SUBJECTS,
  students: APP_STUDENTS
};

function refreshStateFromStorage() {
  state.exams = Array.isArray(getExams()) ? getExams() : [];
  state.questions = Array.isArray(getQuestions()) ? getQuestions() : [];
  state.results = Array.isArray(getResults()) ? getResults() : [];
  state.users = Array.isArray(getUsers()) ? getUsers() : [];
  state.students = state.users.filter((u) => String(u.role || "").toLowerCase() === "student");
}

function persistExams() {
  saveExams(state.exams);
}

function persistQuestions() {
  saveQuestions(state.questions);
}

function persistResults() {
  saveResults(state.results);
}

function showView(viewId) {
  const all = ["login-view", "admin-dashboard-view", "student-dashboard-view", "exam-view", "result-view"];
  const prev = showView._current;
  showView._current = viewId;
  if (prev && prev === "exam-view" && viewId !== "exam-view") {
    leaveExamSurface();
  }
  all.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.display = id === viewId ? "flex" : "none";
  });
}

function mountErpForRole() {
  const erp = document.getElementById("erp-root");
  if (!erp) return;
  const host = isAdmin()
    ? document.getElementById("admin-dashboard-view")
    : document.getElementById("student-dashboard-view");
  if (host && erp.parentElement !== host) {
    host.appendChild(erp);
  }
}

function leaveExamSurface() {
  stopTimer();
  resetSession();
  const sel = document.getElementById("take-exam-select");
  const active = document.getElementById("take-exam-active");
  if (sel) sel.style.display = "block";
  if (active) {
    active.style.display = "none";
    active.style.flexDirection = "column";
  }
}

function initials(name) {
  if (!name || !String(name).trim()) return "—";
  return String(name).split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

function getGrade(pct) {
  if (pct >= 90) return { label: "A+", cls: "grade-a" };
  if (pct >= 75) return { label: "A", cls: "grade-a" };
  if (pct >= 60) return { label: "B", cls: "grade-b" };
  if (pct >= 50) return { label: "C", cls: "grade-c" };
  return { label: "F", cls: "grade-f" };
}

function statusBadge(status) {
  const map = {
    live: '<span class="badge badge-live">● Live</span>',
    scheduled: '<span class="badge badge-scheduled">Scheduled</span>',
    draft: '<span class="badge badge-draft">Draft</span>',
    ended: '<span class="badge badge-ended">Ended</span>'
  };
  return map[status] || "";
}

function formatDateTime(date, time) {
  if (!date) return "—";
  const d = new Date(`${date}T${time || "00:00"}`);
  const today = new Date();
  const isToday = d.toDateString() === today.toDateString();
  const timeStr = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  if (isToday) return `Today, ${timeStr}`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + ", " + timeStr;
}

function showModal(title, body, onConfirm, confirmLabel = "Confirm", confirmClass = "btn-primary") {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").textContent = body;
  const btn = document.getElementById("modal-confirm");
  btn.className = `btn ${confirmClass}`;
  btn.textContent = confirmLabel;
  btn.onclick = () => { closeModal(); onConfirm(); };
  document.getElementById("modal-overlay").classList.add("open");
}

function closeModal() {
  document.getElementById("modal-overlay").classList.remove("open");
}

function toast(msg) {
  const t = document.createElement("div");
  t.textContent = msg;
  Object.assign(t.style, {
    position: "fixed", bottom: "24px", left: "50%", transform: "translateX(-50%)",
    background: "#0f172a", color: "#f1f5f9", padding: "10px 20px",
    borderRadius: "8px", fontSize: "13px", fontFamily: "'Sora', sans-serif",
    zIndex: "9999", boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
    opacity: "0", transition: "opacity 0.2s", whiteSpace: "nowrap"
  });
  document.body.appendChild(t);
  setTimeout(() => t.style.opacity = "1", 10);
  setTimeout(() => { t.style.opacity = "0"; setTimeout(() => t.remove(), 300); }, 2800);
}

function applyConfig() {
  const cfg = state.config;
  const tag = document.querySelector(".logo-tag");
  if (tag) tag.textContent = cfg.shortName + " ERP";
  document.title = `${cfg.shortName} EduEval — Online Evaluation`;
  const av = document.querySelector(".user-avatar");
  const nameEl = document.querySelector(".user-info .name");
  const roleEl = document.querySelector(".user-info .role");
  if (av) av.textContent = cfg.faculty.initials;
  if (nameEl) nameEl.textContent = cfg.faculty.name;
  if (roleEl) roleEl.textContent = `${cfg.faculty.role} · ${cfg.faculty.dept}`;
}

function isAdmin() {
  return state.auth.role === "admin";
}

function canAccessPage(pageId) {
  if (isAdmin()) {
    return ["dashboard", "exams", "create", "students"].includes(pageId);
  }
  return ["dashboard", "exams"].includes(pageId);
}

function allowedDefaultPage() {
  return "dashboard";
}

function applyRoleAccess() {
  const adminOnlyNav = new Set(["create", "students"]);
  const studentOnlyNav = new Set(["take"]);
  document.querySelectorAll(".nav-item[data-page]").forEach((item) => {
    const page = item.dataset.page;
    if (isAdmin()) {
      item.style.display = studentOnlyNav.has(page) ? "none" : "";
    } else {
      item.style.display = adminOnlyNav.has(page) ? "none" : "";
    }
  });
  const actionBtn = document.getElementById("topbar-action");
  if (actionBtn) actionBtn.style.display = isAdmin() ? "" : "none";

  const addQuestionBtn = document.getElementById("add-question-btn");
  const saveDraftBtn = document.getElementById("save-draft-btn");
  const publishExamBtn = document.getElementById("publish-exam-btn");
  if (addQuestionBtn) addQuestionBtn.style.display = isAdmin() ? "" : "none";
  if (saveDraftBtn) saveDraftBtn.style.display = isAdmin() ? "" : "none";
  if (publishExamBtn) publishExamBtn.style.display = isAdmin() ? "" : "none";
}

function updateUserChip() {
  const user = state.currentUser || state.auth.user;
  if (!user) return;
  const userName = user.name || user.email || "User";
  const roleLabel = (user.role || "student").toLowerCase() === "admin" ? "Admin" : "Student";
  const av = document.querySelector(".user-avatar");
  const nameEl = document.querySelector(".user-info .name");
  const roleEl = document.querySelector(".user-info .role");
  if (av) av.textContent = initials(userName);
  if (nameEl) nameEl.textContent = userName;
  if (roleEl) roleEl.textContent = roleLabel;
}

function updateResultViewChrome() {
  const sub = document.getElementById("result-view-sub");
  const desc = document.getElementById("result-view-desc");
  if (isAdmin()) {
    if (sub) sub.textContent = "Evaluation Reports";
    if (desc) desc.textContent = "View student performance and export reports";
  } else {
    if (sub) sub.textContent = "Student Portal";
    if (desc) desc.textContent = "Your exam results";
  }
}

function redirectByRole() {
  mountErpForRole();
  applyRoleAccess();
  updateUserChip();
  if (state.auth.role === "admin") {
    showView("admin-dashboard-view");
    showPage("dashboard");
  } else {
    showView("student-dashboard-view");
    showPage("dashboard");
  }
}

function handleLoginSubmit() {
  const emailInput = document.getElementById("login-email");
  const passwordInput = document.getElementById("login-password");
  const errorEl = document.getElementById("login-error");
  const email = emailInput ? emailInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value : "";
  const result = login(email, password);
  if (!result.success) {
    if (errorEl) errorEl.textContent = "Invalid credentials";
    return;
  }

  state.auth.user = result.user;
  state.currentUser = result.user;
  state.auth.role = (result.user.role || "student").toLowerCase() === "admin" ? "admin" : "student";
  if (emailInput) emailInput.value = "";
  if (passwordInput) passwordInput.value = "";
  if (errorEl) errorEl.textContent = "";
  refreshStateFromStorage();
  redirectByRole();
}

function showLogin() {
  showView("login-view");
  const emailInput = document.getElementById("login-email");
  if (emailInput) emailInput.focus();
}

function logoutAndLock() {
  logout();
  state.currentUser = null;
  state.auth.user = null;
  state.auth.role = null;
  leaveExamSurface();
  showView("login-view");
}

const PAGE_META = {
  dashboard: { title: "Dashboard", action: "+ New Exam", actionPage: "create" },
  exams: { title: "All Exams", action: "+ New Exam", actionPage: "create" },
  create: { title: "Create Exam", action: "View Exams", actionPage: "exams" },
  students: { title: "Students", action: null }
};

function showPage(id) {
  if (id === "take") {
    if (isAdmin()) {
      showView("admin-dashboard-view");
      mountErpForRole();
      showPage("dashboard");
      return;
    }
    showView("exam-view");
    document.querySelectorAll(".nav-item").forEach(n =>
      n.classList.toggle("active", n.dataset.page === "take")
    );
    renderTakeExamSelect();
    state.currentPage = "take";
    return;
  }

  if (id === "results") {
    if (!state.auth.user) {
      showView("login-view");
      return;
    }
    refreshStateFromStorage();
    showView("result-view");
    document.querySelectorAll(".nav-item").forEach(n =>
      n.classList.toggle("active", n.dataset.page === "results")
    );
    updateResultViewChrome();
    renderResults();
    state.currentPage = "results";
    return;
  }

  if (!canAccessPage(id)) {
    id = allowedDefaultPage();
  }

  if (state.currentPage === "take" && id !== "take") {
    leaveExamSurface();
  }

  const shell = isAdmin() ? "admin-dashboard-view" : "student-dashboard-view";
  showView(shell);
  mountErpForRole();

  state.currentPage = id;

  document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
  const pageEl = document.getElementById(`page-${id}`);
  if (pageEl) pageEl.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(n =>
    n.classList.toggle("active", n.dataset.page === id)
  );

  const cfg = state.config;
  const subMap = {
    dashboard: `${cfg.academicYear} · ${cfg.semester}`,
    exams: `${cfg.academicYear} · ${cfg.semester}`,
    students: `${cfg.department} · ${cfg.division}`,
    create: "New Evaluation"
  };

  const meta = PAGE_META[id];
  const titleEl = document.getElementById("page-title");
  const subEl = document.getElementById("page-sub");
  if (meta && titleEl) titleEl.textContent = meta.title;
  if (subEl) subEl.textContent = subMap[id] || "";

  const actionBtn = document.getElementById("topbar-action");
  if (meta && meta.action && isAdmin()) {
    actionBtn.textContent = meta.action;
    actionBtn.style.display = "";
    actionBtn.onclick = () => meta.actionPage ? showPage(meta.actionPage) : null;
  } else if (actionBtn) {
    actionBtn.style.display = "none";
  }

  const renderers = {
    dashboard: renderDashboard,
    exams: renderAllExams,
    create: renderCreateExam,
    students: renderStudents
  };
  if (renderers[id]) renderers[id]();
  applyRoleAccess();
}

function renderDashboard() {
  refreshStateFromStorage();
  const resultRecords = getResultRecordsMap();
  const liveCount = state.exams.filter(e => e && e.status === "live").length;
  const totalSubs = state.exams.reduce((s, e) => s + (Number(e.submissions) || 0), 0);

  let allScores = [];
  Object.values(resultRecords).forEach(records =>
    records.forEach(r => {
      const t = Number(r.total) || 0;
      if (t > 0) allScores.push(Math.round((Number(r.score) / t) * 100));
    })
  );
  const avgScore = allScores.length
    ? (allScores.reduce((a, b) => a + b, 0) / allScores.length).toFixed(1)
    : "—";
  const passRate = allScores.length
    ? Math.round((allScores.filter(s => s >= 50).length / allScores.length) * 100)
    : "—";

  const metricsEl = document.getElementById("dashboard-metrics");
  if (metricsEl) {
    metricsEl.innerHTML = `
    <div class="metric-card">
      <div class="metric-label">Active Exams</div>
      <div class="metric-val">${liveCount}</div>
      <div class="metric-sub ${liveCount > 0 ? "metric-up" : ""}">
        ${liveCount > 0 ? `↑ ${liveCount} currently live` : "None live right now"}
      </div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Total Submissions</div>
      <div class="metric-val">${totalSubs}</div>
      <div class="metric-sub">Across all exams</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Avg Score</div>
      <div class="metric-val">${avgScore}%</div>
      <div class="metric-sub">From recorded results</div>
    </div>
    <div class="metric-card">
      <div class="metric-label">Pass Rate</div>
      <div class="metric-val">${passRate}%</div>
      <div class="metric-sub">Threshold: 50%</div>
    </div>
  `;
  }

  const upcoming = state.exams.filter(e => e && e.status !== "ended");
  const tableEl = document.getElementById("dashboard-exams-table");
  if (tableEl) {
    tableEl.innerHTML = upcoming.length
      ? upcoming.map(exam => {
        const tm = Number(exam.totalMarks) || sumMarksForExam(exam.id) || 0;
        return `
        <tr>
          <td>
            <strong>${exam.title || "—"}</strong><br>
            <span style="font-size:11px;color:var(--text-secondary);font-family:var(--mono)">${exam.subject || ""}</span>
          </td>
          <td>${examSubjectName(exam)}</td>
          <td style="font-family:var(--mono);font-size:11.5px">${formatDateTime(exam.date, exam.time)}</td>
          <td style="font-family:var(--mono)">${Number(exam.duration) || 0} min</td>
          <td style="font-family:var(--mono)">${tm}</td>
          <td>${statusBadge(exam.status)}</td>
          <td>
            ${!isAdmin() && exam.status === "live"
        ? `<button class="btn btn-sm btn-primary" onclick="startExamSession(${exam.id})">Enter</button>`
        : `<button class="btn btn-sm" onclick="showPage('exams')">View</button>`}
          </td>
        </tr>
      `;
      }).join("")
      : `<tr><td colspan="7" style="text-align:center;font-size:12px;color:var(--text-secondary);padding:18px">No upcoming exams.</td></tr>`;
  }

  const buckets = { "F": 0, "D": 0, "C": 0, "B": 0, "A": 0, "A+": 0 };
  allScores.forEach(p => {
    if (p >= 90) buckets["A+"]++;
    else if (p >= 75) buckets["A"]++;
    else if (p >= 60) buckets["B"]++;
    else if (p >= 50) buckets["C"]++;
    else if (p >= 35) buckets["D"]++;
    else buckets["F"]++;
  });
  const colors = { "F": "#dc2626", "D": "#ea580c", "C": "#ca8a04", "B": "#1a56db", "A": "#1a56db", "A+": "#1a56db" };
  const opacities = { "F": 1, "D": 1, "C": 1, "B": 1, "A": 0.65, "A+": 0.35 };
  const maxCount = Math.max(...Object.values(buckets), 1);
  const chartEl = document.getElementById("score-dist-chart");
  if (chartEl) {
    chartEl.innerHTML =
      Object.entries(buckets).map(([label, count]) => `
      <div class="bar-col">
        <div class="bar-fill"
          style="height:${Math.round((count / maxCount) * 60)}px;background:${colors[label]};opacity:${opacities[label]}">
        </div>
        <div class="bar-lbl">${label}</div>
      </div>
    `).join("");
  }

  const subjectScores = {};
  state.exams.forEach(exam => {
    if (!exam) return;
    const recs = resultRecords[Number(exam.id)];
    if (!recs || !recs.length) return;
    const avg = recs.reduce((s, r) => {
      const t = Number(r.total) || 0;
      return s + (t > 0 ? Math.round((Number(r.score) / t) * 100) : 0);
    }, 0) / recs.length;
    const key = exam.subject || "";
    (subjectScores[key] = subjectScores[key] || []).push(avg);
  });
  const subjectColors = ["#1a56db", "#6366f1", "#0d9488", "#ca8a04", "#dc2626"];
  let ci = 0;
  const subjectHTML = Object.entries(subjectScores).map(([code, scores]) => {
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const color = subjectColors[ci++ % subjectColors.length];
    return `
      <div class="subj-item">
        <div class="subj-header">
          <span>${getSubjectName(code)}</span>
          <span class="subj-pct">${avg}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width:${avg}%;background:${color}"></div>
        </div>
      </div>
    `;
  }).join("");
  const perfEl = document.getElementById("subject-perf");
  if (perfEl) {
    perfEl.innerHTML =
      subjectHTML || `<div style="font-size:12px;color:var(--text-secondary);font-family:var(--mono)">No results recorded yet.</div>`;
  }
}

function renderAllExams() {
  refreshStateFromStorage();
  const badge = document.getElementById("exam-count-badge");
  if (badge) badge.textContent = String(state.exams.length);
  const tbody = document.getElementById("all-exams-table");
  if (!tbody) return;
  if (!state.exams.length) {
    tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;font-size:12px;color:var(--text-secondary);padding:18px">No exams available</td></tr>`;
    return;
  }
  tbody.innerHTML = state.exams.map(exam => {
    const nq = questionCountForExam(exam.id);
    const tm = Number(exam.totalMarks) || sumMarksForExam(exam.id) || 0;
    return `
    <tr>
      <td><strong>${exam.title || "—"}</strong></td>
      <td style="font-family:var(--mono);font-size:11.5px">${exam.subject || ""}</td>
      <td style="font-family:var(--mono)">${nq}</td>
      <td style="font-family:var(--mono)">${tm}</td>
      <td style="font-family:var(--mono)">${Number(exam.duration) || 0} min</td>
      <td style="font-family:var(--mono)">${(Number(exam.submissions) || 0) > 0 ? (Number(exam.submissions) || 0) + " / " + (Number(exam.totalStudents) || 1) : "—"}</td>
      <td>${statusBadge(exam.status)}</td>
      <td>
        ${isAdmin() && exam.status === "draft" ? `<button class="btn btn-sm btn-primary" onclick="publishExamById(${exam.id})">Publish</button>` : ""}
        ${isAdmin() && exam.status === "scheduled" ? `<button class="btn btn-sm" onclick="liveExamById(${exam.id})">Go Live</button>` : ""}
        ${isAdmin() && exam.status === "live" ? `<button class="btn btn-sm btn-danger" onclick="endExamById(${exam.id})">End</button>` : ""}
        ${exam.status === "ended" ? `<button class="btn btn-sm" onclick="showPage('results')">Results</button>` : ""}
        ${!isAdmin() && exam.status === "live" ? `<button class="btn btn-sm btn-primary" onclick="startExamSession(${exam.id})">Start Exam</button>` : ""}
      </td>
    </tr>
  `;
  }).join("");
}

function publishExamById(id) {
  if (!isAdmin()) return;
  const exam = state.exams.find(e => Number(e.id) === Number(id));
  if (!exam) return;
  showModal("Publish Exam",
    `Publish "${exam.title}" as a scheduled exam?`,
    () => {
      exam.status = "scheduled";
      persistExams();
      renderAllExams();
      toast("Exam published.");
    }
  );
}

function liveExamById(id) {
  if (!isAdmin()) return;
  const exam = state.exams.find(e => Number(e.id) === Number(id));
  if (!exam) return;
  showModal("Go Live",
    `Mark "${exam.title}" as LIVE now? Students can attempt it immediately.`,
    () => {
      exam.status = "live";
      persistExams();
      renderAllExams();
      toast("Exam is now live.");
    }
  );
}

function endExamById(id) {
  if (!isAdmin()) return;
  const exam = state.exams.find(e => Number(e.id) === Number(id));
  if (!exam) return;
  showModal("End Exam",
    `End "${exam.title}"? No further submissions will be accepted.`,
    () => {
      exam.status = "ended";
      persistExams();
      renderAllExams();
      toast("Exam ended.");
    },
    "End Exam", "btn-danger"
  );
}

function pendingQuestionsList() {
  const pid = state.pendingExamId;
  if (pid == null) return [];
  return state.questions.filter((q) => Number(q.exam_id) === Number(pid));
}

function renderCreateExam() {
  if (!isAdmin()) { showPage("exams"); return; }
  state.pendingExamId = Date.now();
  const subjectSelect = document.getElementById("exam-subject");
  if (subjectSelect) {
    subjectSelect.innerHTML = state.subjects.map(s =>
      `<option value="${s.code}">${s.code} — ${s.name}</option>`
    ).join("");
  }
  const dateEl = document.getElementById("exam-date");
  if (dateEl) dateEl.value = new Date().toISOString().split("T")[0];
  renderDraftQuestions();
}

function renderDraftQuestions() {
  const container = document.getElementById("create-questions-list");
  if (!container) return;
  const list = pendingQuestionsList();
  if (!list.length) {
    container.innerHTML = `
      <div style="margin:0 20px 10px;padding:16px;background:var(--bg-secondary);border-radius:10px;
        font-size:12px;color:var(--text-secondary);text-align:center;font-family:var(--mono)">
        No questions added yet — fill in the form below and click "+ Add Question".
      </div>`;
    return;
  }
  const answerMap = { A: 0, B: 1, C: 2, D: 3 };
  container.innerHTML = list.map((q, i) => {
    const opts = q.options || {};
    const letters = ["A", "B", "C", "D"];
    const parts = letters.map((L, oi) => {
      const opt = opts[L] != null ? String(opts[L]) : "";
      const cor = String(q.correct_option || "A").toUpperCase();
      const idx = answerMap[cor] != null ? answerMap[cor] : 0;
      return `
          <div class="q-option ${oi === idx ? "selected" : ""}">
            <span class="option-circle">${L}</span>
            ${opt}${oi === idx ? ' <span style="font-size:10px;margin-left:4px">✓ correct</span>' : ""}
          </div>`;
    });
    return `
    <div class="q-block">
      <div class="q-header">
        <span class="q-num">Q${i + 1}</span>
        <span class="q-type-tag">MCQ · ${Number(q.marks) || 1} marks</span>
        <button class="btn btn-sm"
          style="margin-left:auto;border-color:#dc2626;color:#dc2626;padding:2px 8px;font-size:10px"
          type="button"
          onclick="removePendingQuestion(${q.id})">Remove</button>
      </div>
      <div class="q-text">${q.question_text || ""}</div>
      <div class="q-options">${parts.join("")}</div>
    </div>
  `;
  }).join("");
}

function removePendingQuestion(qid) {
  if (!isAdmin()) return;
  state.questions = state.questions.filter((q) => Number(q.id) !== Number(qid));
  persistQuestions();
  renderDraftQuestions();
}

document.getElementById("add-question-btn").addEventListener("click", () => {
  if (!isAdmin()) return;
  if (state.pendingExamId == null) state.pendingExamId = Date.now();
  const text = document.getElementById("new-q-text").value.trim();
  const marks = parseInt(document.getElementById("new-q-marks").value, 10) || 2;
  const optsRaw = ["a", "b", "c", "d"].map(l => document.getElementById(`new-opt-${l}`).value.trim());
  const correct = parseInt(document.getElementById("new-q-correct").value, 10);
  if (!text || !optsRaw[0] || !optsRaw[1]) { toast("Please enter the question and at least options A and B."); return; }
  const letters = ["A", "B", "C", "D"];
  const options = { A: optsRaw[0] || "", B: optsRaw[1] || "", C: optsRaw[2] || "", D: optsRaw[3] || "" };
  const correctLetter = letters[Math.min(Math.max(correct, 0), 3)];
  const row = {
    id: Date.now(),
    exam_id: state.pendingExamId,
    question_text: text,
    options,
    correct_option: correctLetter,
    marks: Number(marks) || 1
  };
  state.questions.push(row);
  persistQuestions();
  ["new-q-text", "new-opt-a", "new-opt-b", "new-opt-c", "new-opt-d"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = "";
  });
  renderDraftQuestions();
  toast("Question added.");
});

document.getElementById("save-draft-btn").addEventListener("click", () => {
  if (!isAdmin()) return;
  const titleEl = document.getElementById("exam-title");
  if (!titleEl || !titleEl.value.trim()) { toast("Please enter an exam title."); return; }
  saveExam("draft");
});

document.getElementById("publish-exam-btn").addEventListener("click", () => {
  if (!isAdmin()) return;
  const titleEl = document.getElementById("exam-title");
  if (!titleEl || !titleEl.value.trim()) { toast("Please enter an exam title."); return; }
  const pq = pendingQuestionsList();
  if (!pq.length) {
    showModal("Publish Without Questions?",
      "No questions added yet. Publish as scheduled and add questions later?",
      () => saveExam("scheduled"), "Publish Anyway"
    );
    return;
  }
  saveExam("scheduled");
});

function saveExam(status) {
  if (!isAdmin()) return;
  const examId = state.pendingExamId != null ? state.pendingExamId : Date.now();
  state.pendingExamId = examId;
  const codeEl = document.getElementById("exam-subject");
  const code = codeEl ? codeEl.value : "";
  const titleEl = document.getElementById("exam-title");
  const typeEl = document.getElementById("exam-type");
  const dateEl = document.getElementById("exam-date");
  const timeEl = document.getElementById("exam-time");
  const durEl = document.getElementById("exam-duration");
  const marksEl = document.getElementById("exam-marks");
  const negEl = document.getElementById("exam-negative");
  const instrEl = document.getElementById("exam-instructions");
  const idx = state.exams.findIndex((e) => Number(e.id) === Number(examId));
  const sumMarks = sumMarksForExam(examId);
  const formMarks = marksEl ? parseInt(marksEl.value, 10) : 0;
  const totalMarksVal = formMarks || sumMarks || 0;
  const row = {
    id: examId,
    title: titleEl ? titleEl.value.trim() : "",
    subject: code,
    subjectName: getSubjectName(code),
    type: typeEl ? typeEl.value : "Quiz",
    date: dateEl ? dateEl.value : "",
    time: timeEl ? timeEl.value : "",
    duration: durEl ? parseInt(durEl.value, 10) || 60 : 60,
    totalMarks: totalMarksVal,
    negativeMarking: negEl ? parseFloat(negEl.value) || 0 : 0,
    instructions: instrEl ? instrEl.value.trim() : "",
    status,
    submissions: idx >= 0 ? (Number(state.exams[idx].submissions) || 0) : 0,
    totalStudents: idx >= 0 ? (Number(state.exams[idx].totalStudents) || Math.max(state.students.length, 1)) : Math.max(state.students.length, 1)
  };
  if (idx >= 0) state.exams[idx] = { ...state.exams[idx], ...row };
  else state.exams.push(row);
  persistExams();
  state.pendingExamId = Date.now();
  if (titleEl) titleEl.value = "";
  if (instrEl) instrEl.value = "";
  renderDraftQuestions();
  toast(status === "draft" ? "Exam saved as draft." : "Exam published successfully.");
  showPage("exams");
}

function studentVisibleExams() {
  return state.exams.filter((e) => e && (e.status === "live" || e.status === "scheduled"));
}

function renderTakeExamSelect() {
  if (isAdmin()) return;
  const available = studentVisibleExams();
  const container = document.getElementById("take-exam-list");
  if (!container) return;
  if (!available.length) {
    container.innerHTML = `<div style="padding:20px;font-size:12px;color:var(--text-secondary);
      font-family:var(--mono)">No exams available</div>`;
    return;
  }
  container.innerHTML = available.map(exam => {
    const tm = Number(exam.totalMarks) || sumMarksForExam(exam.id) || 0;
    return `
    <div style="margin-bottom:10px;padding:14px 16px;background:var(--bg-secondary);
      border-radius:10px;display:flex;align-items:center;gap:14px;">
      <div style="flex:1">
        <div style="font-size:14px;font-weight:600;color:var(--text-primary)">${exam.title || "—"}</div>
        <div style="font-size:11px;font-family:var(--mono);color:var(--text-secondary);margin-top:2px">
          ${exam.subject || ""} · ${Number(exam.duration) || 0} min · ${tm} marks
          ${(Number(exam.negativeMarking) || 0) > 0 ? ` · −${exam.negativeMarking} negative marking` : ""}
        </div>
        <div style="font-size:11.5px;color:var(--text-secondary);margin-top:5px">${exam.instructions || ""}</div>
      </div>
      ${statusBadge(exam.status)}
      ${exam.status === "live"
        ? `<button class="btn btn-sm btn-primary" onclick="startExamSession(${exam.id})">Start Exam</button>`
        : `<button class="btn btn-sm" disabled style="opacity:0.5;cursor:not-allowed">Not Started Yet</button>`}
    </div>
  `;
  }).join("");
}

function startExamSession(examId) {
  if (isAdmin()) { toast("Admins cannot attempt exams"); return; }
  const exam = state.exams.find((e) => Number(e.id) === Number(examId));
  if (!exam) { toast("No exams available"); return; }

  const uid = state.currentUser && state.currentUser.id != null
    ? state.currentUser.id
    : normalizeUserId(state.auth.user || getCurrentUser());
  const alreadyAttempted = state.results.some((r) =>
    String(r.student_id) === String(uid) && Number(r.exam_id) === Number(exam.id)
  );
  if (alreadyAttempted) {
    toast("You have already attempted this exam");
    return;
  }

  const rawQs = state.questions.filter((q) => Number(q.exam_id) === Number(exam.id));
  if (!rawQs.length) {
    toast("No questions available");
    return;
  }

  const questionList = buildSessionQuestions(rawQs);
  showView("exam-view");
  state.currentPage = "take";

  state.session.examId = exam.id;
  state.session.currentExam = exam;
  state.session.questionList = questionList;
  state.session.currentQuestionIndex = 0;
  state.session.answers = {};
  state.currentExam = exam;
  state.answers = {};
  state.session.secondsLeft = (Number(exam.duration) || 10) * 60;

  const sel = document.getElementById("take-exam-select");
  const active = document.getElementById("take-exam-active");
  if (sel) sel.style.display = "none";
  if (active) {
    active.style.display = "flex";
    active.style.flexDirection = "column";
  }

  const tTitle = document.getElementById("take-exam-title");
  const tCode = document.getElementById("take-exam-code");
  const tm = Number(exam.totalMarks) || sumMarksForExam(exam.id) || 0;
  if (tTitle) tTitle.textContent = exam.title || "—";
  if (tCode) tCode.textContent = `${exam.subject || ""} · ${tm} marks`;

  renderQuestionNav();
  renderCurrentQuestion();
  startTimer();

  const prevB = document.getElementById("prev-btn");
  const nextB = document.getElementById("next-btn");
  const subB = document.getElementById("submit-exam-btn");
  if (prevB) prevB.onclick = () => navigate(-1);
  if (nextB) nextB.onclick = () => navigate(1);
  if (subB) subB.onclick = () => confirmSubmit();
}

function resetSession() {
  stopTimer();
  state.session = {
    examId: null,
    currentExam: null,
    questionList: [],
    currentQuestionIndex: 0,
    answers: {},
    timerInterval: null,
    secondsLeft: 0
  };
  state.currentExam = null;
  state.answers = {};
}

function startTimer() {
  stopTimer();
  updateTimerDisplay();
  state.session.timerInterval = setInterval(() => {
    state.session.secondsLeft--;
    if (state.session.secondsLeft <= 0) { stopTimer(); toast("Time up! Auto-submitting."); submitExam(); return; }
    updateTimerDisplay();
  }, 1000);
}

function stopTimer() {
  if (state.session.timerInterval) { clearInterval(state.session.timerInterval); state.session.timerInterval = null; }
}

function updateTimerDisplay() {
  const s = state.session.secondsLeft;
  const el = document.getElementById("timer");
  if (!el) return;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  el.textContent = `⏱ ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  el.style.color = s < 300 ? "#dc2626" : "var(--accent)";
}

function renderQuestionNav() {
  const list = state.session.questionList || [];
  const nav = document.getElementById("q-nav");
  if (!nav) return;
  nav.innerHTML = list.map((q, i) => {
    const cls = ["q-nav-btn",
      state.session.answers[q.id] ? "answered" : "",
      i === state.session.currentQuestionIndex ? "current" : ""
    ].filter(Boolean).join(" ");
    return `<div class="${cls}" onclick="goToQuestion(${i})">${i + 1}</div>`;
  }).join("");
}

function goToQuestion(i) {
  state.session.currentQuestionIndex = i;
  renderQuestionNav();
  renderCurrentQuestion();
}

function navigate(dir) {
  const list = state.session.questionList || [];
  if (!list.length) return;
  state.session.currentQuestionIndex = Math.max(0, Math.min(list.length - 1, state.session.currentQuestionIndex + dir));
  renderQuestionNav();
  renderCurrentQuestion();
}

function renderCurrentQuestion() {
  const list = state.session.questionList || [];
  const qi = state.session.currentQuestionIndex;
  const q = list[qi];
  if (!q) return;
  const answered = list.filter((qq) => Boolean(state.session.answers[qq.id])).length;
  const ac = document.getElementById("answered-count");
  if (ac) ac.textContent = `Answered: ${answered} / ${list.length}`;
  const disp = document.getElementById("question-display");
  if (!disp) return;
  disp.innerHTML = `
    <div class="q-block" style="margin:0">
      <div class="q-header">
        <span class="q-num">Q${qi + 1}</span>
        <span class="q-type-tag">MCQ · ${q.marks} marks</span>
      </div>
      <div class="q-text">${q.text}</div>
      <div class="q-options">
        ${q.options.map((opt, oi) => `
          <div class="q-option ${state.session.answers[q.id] === String.fromCharCode(65 + oi) ? "selected" : ""}"
            onclick="selectAnswer(${oi})">
            <span class="option-circle">${String.fromCharCode(65 + oi)}</span> ${opt}
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function selectAnswer(optionIndex) {
  const list = state.session.questionList || [];
  const q = list[state.session.currentQuestionIndex];
  if (!q) return;
  const letter = String.fromCharCode(65 + optionIndex);
  state.session.answers[q.id] = letter;
  state.answers[q.id] = letter;
  renderQuestionNav();
  renderCurrentQuestion();
}

function confirmSubmit() {
  const list = state.session.questionList || [];
  if (!list.length) return;
  const unanswered = list.filter((q) => !state.session.answers[q.id]).length;
  showModal(
    "Submit Exam?",
    unanswered > 0
      ? `You have ${unanswered} unanswered question(s). Submit anyway?`
      : "Are you sure? This cannot be undone.",
    submitExam,
    unanswered > 0 ? "Submit Anyway" : "Submit"
  );
}

function submitExam() {
  const exam = state.currentExam || state.session.currentExam;
  const list = state.session.questionList || [];
  if (!exam || !list.length) return;

  let score = 0;
  list.forEach((q) => {
    const selected = state.session.answers[q.id];
    if (selected == null || selected === "") return;
    if (String(selected).toUpperCase() === String(q.correct_option || "A").toUpperCase()) score += 1;
  });
  const total = list.length;

  const sid = state.currentUser && state.currentUser.id != null
    ? state.currentUser.id
    : normalizeUserId(state.auth.user || getCurrentUser());
  const result = {
    id: Date.now(),
    student_id: sid,
    exam_id: exam.id,
    score,
    total,
    created_at: new Date().toISOString()
  };
  const dupe = state.results.some((r) =>
    String(r.student_id) === String(result.student_id) && Number(r.exam_id) === Number(result.exam_id)
  );
  if (!dupe) {
    state.results.push(result);
    persistResults();
  }

  const ex = state.exams.find((e) => Number(e.id) === Number(exam.id));
  if (ex) {
    ex.submissions = Math.min((Number(ex.submissions) || 0) + 1, Number(ex.totalStudents) || 1);
    persistExams();
  }
  stopTimer();

  showModal("Exam Submitted!",
    `Your Score: ${score} / ${total}`,
    () => {
      resetSession();
      const act = document.getElementById("take-exam-active");
      const sel = document.getElementById("take-exam-select");
      if (act) { act.style.display = "none"; act.style.flexDirection = "column"; }
      if (sel) sel.style.display = "block";
      showView("result-view");
      updateResultViewChrome();
      renderResults();
      state.currentPage = "results";
    },
    "View Results"
  );
}

function exportResultsPdf() {
  const select = document.getElementById("results-exam-select");
  const examId = select ? Number(select.value) : NaN;
  const examTitle = Number.isNaN(examId) ? "Results" : getExamTitle(examId);
  const uid = state.currentUser && state.currentUser.id != null
    ? state.currentUser.id
    : normalizeUserId(state.auth.user || getCurrentUser());
  const rows = state.results.filter((r) => {
    const examMatch = Number.isNaN(examId) ? true : Number(r.exam_id) === examId;
    const roleMatch = isAdmin() ? true : String(r.student_id) === String(uid);
    return examMatch && roleMatch;
  });
  if (!rows.length) {
    toast("No results yet");
    return;
  }

  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    toast("Popup blocked. Please allow popups.");
    return;
  }

  const htmlRows = rows.map((r, idx) => {
    const student = state.users.find((u) => String(normalizeUserId(u)) === String(r.student_id));
    const exam = state.exams.find((e) => Number(e.id) === Number(r.exam_id));
    const studentName = student?.name || "Student";
    const examName = exam?.title || getExamTitle(r.exam_id);
    const submittedAt = r.created_at ? new Date(r.created_at).toLocaleString() : "—";
    return `<tr><td>${idx + 1}</td><td>${studentName}</td><td>${examName}</td><td>${r.score} / ${r.total}</td><td>${submittedAt}</td></tr>`;
  }).join("");

  printWindow.document.write(`<!DOCTYPE html><html><head><title>Results Export</title><style>body{font-family:Arial,sans-serif;padding:24px;}h2{margin:0 0 8px;}p{margin:0 0 16px;color:#555;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #ddd;padding:8px;text-align:left;font-size:12px;}th{background:#f5f5f5;}</style></head><body><h2>EduEval Results</h2><p>${examTitle}</p><table><thead><tr><th>#</th><th>Student</th><th>Exam</th><th>Score</th><th>Submitted At</th></tr></thead><tbody>${htmlRows}</tbody></table></body></html>`);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function notifyStudentsNow() {
  const payload = {
    id: Date.now(),
    message: "Students have been notified successfully",
    created_at: new Date().toISOString()
  };
  let items = [];
  try {
    const raw = localStorage.getItem("edueval_notifications");
    items = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(items)) items = [];
  } catch (error) {
    items = [];
  }
  items.push(payload);
  localStorage.setItem("edueval_notifications", JSON.stringify(items));
  alert("Students have been notified successfully");
}

function renderResults() {
  refreshStateFromStorage();
  const exportBtn = document.getElementById("export-results-btn");
  const notifyBtn = document.getElementById("notify-students-btn");
  if (exportBtn) exportBtn.style.display = isAdmin() ? "" : "none";
  if (notifyBtn) notifyBtn.style.display = isAdmin() ? "" : "none";

  const select = document.getElementById("results-exam-select");
  const listEl = document.getElementById("results-list");
  if (!select || !listEl) return;

  const uid = state.currentUser && state.currentUser.id != null
    ? state.currentUser.id
    : normalizeUserId(state.auth.user || getCurrentUser());
  const allResults = Array.isArray(state.results) ? state.results : [];
  const visibleResults = isAdmin()
    ? allResults
    : allResults.filter((r) => String(r.student_id) === String(uid));

  if (!visibleResults.length) {
    select.innerHTML = `<option>No results yet</option>`;
    listEl.innerHTML = `<div style="padding:20px;font-size:12px;font-family:var(--mono);color:var(--text-secondary)">No results yet</div>`;
    if (exportBtn) exportBtn.onclick = () => toast("No results yet");
    if (notifyBtn) notifyBtn.onclick = notifyStudentsNow;
    return;
  }

  const examIds = [...new Set(visibleResults.map((r) => Number(r.exam_id)))];
  select.innerHTML = examIds.map((eid) => {
    const e = state.exams.find((x) => Number(x.id) === Number(eid));
    const label = e ? `${e.title || "—"} — ${examSubjectName(e)}` : getExamTitle(eid);
    return `<option value="${eid}">${label}</option>`;
  }).join("");

  if (examIds.length > 0) {
    renderResultList(examIds[0]);
  } else {
    listEl.innerHTML = `<div style="padding:20px;font-size:12px;font-family:var(--mono);color:var(--text-secondary)">No results yet</div>`;
  }
  select.onchange = () => {
    const v = parseInt(select.value, 10);
    if (!Number.isNaN(v)) renderResultList(v);
  };
  if (exportBtn) exportBtn.onclick = exportResultsPdf;
  if (notifyBtn) notifyBtn.onclick = notifyStudentsNow;
}

function renderResultList(examId) {
  const listEl = document.getElementById("results-list");
  if (!listEl) return;
  const uid = state.currentUser && state.currentUser.id != null
    ? state.currentUser.id
    : normalizeUserId(state.auth.user || getCurrentUser());
  const records = state.results.filter((r) =>
    Number(r.exam_id) === Number(examId) && (isAdmin() || String(r.student_id) === String(uid))
  );
  if (!records.length) {
    listEl.innerHTML = `<div style="padding:20px;font-size:12px;font-family:var(--mono);color:var(--text-secondary)">No results yet</div>`;
    return;
  }
  const users = Array.isArray(state.users) ? state.users : [];
  const examTitle = getExamTitle(examId);

  if (isAdmin()) {
    listEl.innerHTML = [...records].sort((a, b) => Number(b.score) - Number(a.score)).map(r => {
      const u = users.find((x) => String(normalizeUserId(x)) === String(r.student_id));
      const displayName = u && u.name ? u.name : `Student ${r.student_id}`;
      const timeText = r.created_at ? new Date(r.created_at).toLocaleString() : "—";
      return `
      <div class="result-card">
        <div class="result-avatar">${initials(displayName)}</div>
        <div class="result-info">
          <div class="result-name">${displayName}</div>
          <div class="result-meta">Student: ${displayName} · Exam: ${examTitle} · Score: ${r.score} / ${r.total} · ${timeText}</div>
          <div class="progress-bar" style="margin-top:5px;width:200px">
            <div class="progress-fill" style="width:${(Number(r.total) > 0 ? Math.round((Number(r.score) / Number(r.total)) * 100) : 0)}%"></div>
          </div>
        </div>
        <div class="score-ring">
          <div class="score-val">${r.score}</div>
          <div class="score-total">/ ${r.total}</div>
        </div>
        <div class="grade-badge ${getGrade(Number(r.total) > 0 ? Math.round((Number(r.score) / Number(r.total)) * 100) : 0).cls}">${getGrade(Number(r.total) > 0 ? Math.round((Number(r.score) / Number(r.total)) * 100) : 0).label}</div>
      </div>
    `;
    }).join("");
    return;
  }

  listEl.innerHTML = [...records].sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0)).map(r => {
    const pct = Number(r.total) > 0 ? Math.round((Number(r.score) / Number(r.total)) * 100) : 0;
    const grade = getGrade(pct);
    const title = getExamTitle(r.exam_id);
    const timeText = r.created_at ? new Date(r.created_at).toLocaleString() : "—";
    return `
      <div class="result-card">
        <div class="result-avatar">${initials(title)}</div>
        <div class="result-info">
          <div class="result-name">${title}</div>
          <div class="result-meta">Score: ${r.score} / ${r.total} · ${timeText}</div>
          <div class="progress-bar" style="margin-top:5px;width:200px">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="score-ring">
          <div class="score-val">${r.score}</div>
          <div class="score-total">/ ${r.total}</div>
        </div>
        <div class="grade-badge ${grade.cls}">${grade.label}</div>
      </div>
    `;
  }).join("");
}

function renderStudents() {
  if (!isAdmin()) { showPage("dashboard"); return; }
  refreshStateFromStorage();
  const students = state.users.filter((u) => String(u.role || "").toLowerCase() === "student");
  const cnt = document.getElementById("student-count");
  const tbody = document.getElementById("students-table");
  if (cnt) cnt.textContent = String(students.length);
  if (!tbody) return;
  if (!students.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;font-size:12px;color:var(--text-secondary);padding:18px">No students</td></tr>`;
    return;
  }
  tbody.innerHTML = students.map((s, i) => {
    const myResults = state.results.filter((r) => String(r.student_id) === String(s.id));
    const taken = myResults.length;
    const avg = taken ? Math.round((myResults.reduce((sum, r) => sum + (Number(r.total) > 0 ? (Number(r.score) / Number(r.total)) * 100 : 0), 0) / taken)) : 0;
    const status = avg >= 50 ? "Active" : "At Risk";
    const cls = avg >= 50 ? "badge-active" : "badge-atrisk";
    return `
      <tr>
        <td style="font-family:var(--mono)">${s.email || `student${i + 1}@test.com`}</td>
        <td>${s.name || "Student"}</td>
        <td style="font-family:var(--mono)">${taken} / ${Math.max(state.exams.length, 1)}</td>
        <td style="font-family:var(--mono)">${avg}%</td>
        <td style="font-family:var(--mono)">100%</td>
        <td><span class="badge ${cls}">${status}</span></td>
      </tr>
    `;
  }).join("");
}

document.querySelectorAll(".nav-item[data-page]").forEach(item =>
  item.addEventListener("click", () => showPage(item.dataset.page))
);
document.getElementById("modal-cancel").addEventListener("click", closeModal);
document.getElementById("modal-overlay").addEventListener("click", e => {
  if (e.target === document.getElementById("modal-overlay")) closeModal();
});

const logoutBtn = document.createElement("button");
logoutBtn.className = "btn btn-sm";
logoutBtn.textContent = "Logout";
logoutBtn.type = "button";
logoutBtn.onclick = logoutAndLock;
const topbar = document.querySelector(".topbar");
if (topbar) topbar.appendChild(logoutBtn);

const loginBtn = document.getElementById("login-btn");
if (loginBtn) loginBtn.addEventListener("click", handleLoginSubmit);
["login-email", "login-password"].forEach((id) => {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleLoginSubmit();
  });
});

function bindExamResultChrome() {
  const examBack = document.getElementById("exam-back-btn");
  const resultBack = document.getElementById("result-back-btn");
  const examLo = document.getElementById("logout-exam-btn");
  const resLo = document.getElementById("logout-result-btn");
  if (examBack) {
    examBack.onclick = () => {
      if (isAdmin()) {
        showView("admin-dashboard-view");
        mountErpForRole();
        showPage("dashboard");
        return;
      }
      showPage("dashboard");
    };
  }
  if (resultBack) {
    resultBack.onclick = () => {
      showPage("dashboard");
    };
  }
  if (examLo) examLo.onclick = logoutAndLock;
  if (resLo) resLo.onclick = logoutAndLock;
}

bindExamResultChrome();

refreshStateFromStorage();
applyConfig();
state.auth.user = getCurrentUser();
state.currentUser = state.auth.user;
state.auth.role = state.auth.user
  ? ((state.auth.user.role || "student").toLowerCase() === "admin" ? "admin" : "student")
  : null;

if (state.auth.user) {
  mountErpForRole();
  updateUserChip();
  applyRoleAccess();
  redirectByRole();
} else {
  showView("login-view");
  const emailInput = document.getElementById("login-email");
  if (emailInput) emailInput.focus();
}
