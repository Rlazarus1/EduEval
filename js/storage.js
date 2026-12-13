const STORAGE_USERS_KEY = "edueval_users";
const STORAGE_CURRENT_USER_KEY = "edueval_current_user";
const STORAGE_EXAMS_KEY = "edueval_exams";
const STORAGE_QUESTIONS_KEY = "edueval_questions";
const STORAGE_RESULTS_KEY = "edueval_results";

function getUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    if (!raw) return [];
    const users = JSON.parse(raw);
    return Array.isArray(users) ? users : [];
  } catch (error) {
    return [];
  }
}

function saveUsers(users) {
  const list = Array.isArray(users) ? users : [];
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(list));
}

function getCurrentUser() {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENT_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (error) {
    return null;
  }
}

function setCurrentUser(user) {
  if (!user) {
    logoutUser();
    return;
  }
  localStorage.setItem(STORAGE_CURRENT_USER_KEY, JSON.stringify(user));
}

function logoutUser() {
  localStorage.removeItem(STORAGE_CURRENT_USER_KEY);
}

function getExams() {
  try {
    const raw = localStorage.getItem(STORAGE_EXAMS_KEY);
    if (!raw) return [];
    const exams = JSON.parse(raw);
    return Array.isArray(exams) ? exams : [];
  } catch (error) {
    return [];
  }
}

function saveExams(exams) {
  const list = Array.isArray(exams) ? exams : [];
  localStorage.setItem(STORAGE_EXAMS_KEY, JSON.stringify(list));
}

function getQuestions() {
  try {
    const raw = localStorage.getItem(STORAGE_QUESTIONS_KEY);
    if (!raw) return [];
    const questions = JSON.parse(raw);
    return Array.isArray(questions) ? questions : [];
  } catch (error) {
    return [];
  }
}

function saveQuestions(questions) {
  const list = Array.isArray(questions) ? questions : [];
  localStorage.setItem(STORAGE_QUESTIONS_KEY, JSON.stringify(list));
}

function getResults() {
  try {
    const raw = localStorage.getItem(STORAGE_RESULTS_KEY);
    if (!raw) return [];
    const results = JSON.parse(raw);
    return Array.isArray(results) ? results : [];
  } catch (error) {
    return [];
  }
}

function saveResults(results) {
  const list = Array.isArray(results) ? results : [];
  localStorage.setItem(STORAGE_RESULTS_KEY, JSON.stringify(list));
}

(function initDefaultUsers() {
  const users = getUsers();
  if (users.length === 0) {
    saveUsers([
      { id: 1, name: "Rohit Sharma", email: "rohit@test.com", password: "123456", role: "student" },
      { id: 2, name: "Ananya Verma", email: "ananya@test.com", password: "123456", role: "student" },
      { id: 99, name: "Admin", email: "admin@test.com", password: "123456", role: "admin" }
    ]);
    return;
  }
  const normalized = users.map((u, idx) => ({ ...u, id: u.id || idx + 1 }));
  saveUsers(normalized);
})();

(function initDefaultExamData() {
  const exams = getExams();
  if (exams.length > 0) return;

  const defaultExams = [
    {
      id: 1,
      title: "Sample Test",
      subject: "General Knowledge",
      duration: 10,
      totalMarks: 10,
      status: "live",
      type: "Quiz",
      date: new Date().toISOString().split("T")[0],
      time: "10:00",
      negativeMarking: 0,
      instructions: "Answer all questions.",
      submissions: 0,
      totalStudents: 1
    }
  ];

  const defaultQuestions = [
    {
      id: 1,
      exam_id: 1,
      question_text: "What is the capital of India?",
      options: { A: "Mumbai", B: "Delhi", C: "Kolkata", D: "Chennai" },
      correct_option: "B",
      marks: 1
    },
    {
      id: 2,
      exam_id: 1,
      question_text: "How many days are there in a week?",
      options: { A: "5", B: "6", C: "7", D: "8" },
      correct_option: "C",
      marks: 1
    },
    {
      id: 3,
      exam_id: 1,
      question_text: "Which planet is known as the Red Planet?",
      options: { A: "Earth", B: "Mars", C: "Venus", D: "Jupiter" },
      correct_option: "B",
      marks: 1
    },
    {
      id: 4,
      exam_id: 1,
      question_text: "Which is the largest ocean?",
      options: { A: "Indian", B: "Atlantic", C: "Arctic", D: "Pacific" },
      correct_option: "D",
      marks: 1
    }
  ];

  saveExams(defaultExams);
  saveQuestions(defaultQuestions);
})();

(function initDefaultResultsData() {
  const results = getResults();
  if (results.length > 0) return;
  saveResults([]);
})();
