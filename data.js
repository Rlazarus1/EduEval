/**
 * ============================================================
 *  EduEval Pro — DATA CONFIGURATION FILE
 *  data.js
 * ============================================================
 *
 *  This file is the SINGLE SOURCE OF TRUTH for all data in
 *  the ERP evaluation system. Edit this file to:
 *
 *    ✅ Add / remove / edit exams
 *    ✅ Add / remove / edit questions and answer keys
 *    ✅ Add / remove students
 *    ✅ Add pre-existing result records
 *    ✅ Change subjects, departments, academic year info
 *    ✅ Change faculty / college details
 *
 *  HOW TO USE:
 *    1. Edit the sections below (each section is clearly labelled)
 *    2. Save this file
 *    3. Refresh index.html in your browser — changes appear instantly
 *
 *  IMPORTANT: Do NOT rename the variables (DB_CONFIG, DB_EXAMS,
 *  DB_STUDENTS, DB_RESULTS). The app reads these exact names.
 * ============================================================
 */


// ============================================================
//  SECTION 1 — COLLEGE & DEPARTMENT INFO
//  Shown in the sidebar, topbar, and page headers.
// ============================================================

const DB_CONFIG = {
  collegeName:    "MIT College of Engineering",
  shortName:      "MITWPU",
  department:     "Computer Science & Engineering",
  academicYear:   "AY 2025–26",
  semester:       "Semester IV",
  division:       "Division A",

  // Faculty logged in (shown in sidebar bottom)
  faculty: {
    name:    "Dr. Rajesh Muley",
    initials:"DR",
    role:    "Faculty",
    dept:    "CSE"
  }
};


// ============================================================
//  SECTION 2 — SUBJECTS
//  Add or remove subjects here. Use the same "code" value
//  when creating exams below. The app maps code → name
//  automatically.
// ============================================================

const DB_SUBJECTS = [
  { code: "CSE-301",  name: "Data Structures & Algorithms" },
  { code: "CSE-304",  name: "Operating Systems" },
  { code: "CSE-305L", name: "DBMS Lab" },
  { code: "CSE-307",  name: "Computer Networks" },
  { code: "CSE-308",  name: "Theory of Computation" },
  { code: "CSE-310",  name: "Software Engineering" },
];


// ============================================================
//  SECTION 3 — EXAMS
//
//  Each exam object has the following fields:
//
//  id           → Unique number. Never repeat an id.
//  title        → Full exam name shown everywhere.
//  subject      → Must match a "code" from DB_SUBJECTS above.
//  type         → One of: "Unit Test" | "Mid-Term" |
//                  "End-Semester" | "Quiz / Assignment" |
//                  "Practical Viva"
//  date         → Format: "YYYY-MM-DD"
//  time         → Format: "HH:MM" (24-hour)
//  duration     → In MINUTES (e.g. 90 for 1.5 hours)
//  totalMarks   → Maximum marks for this exam
//  negativeMarking → Marks deducted per wrong answer.
//                    Use 0 for no negative marking.
//  instructions → Shown to students before they begin.
//  status       → "draft" | "scheduled" | "live" | "ended"
//                  draft     = not visible to students
//                  scheduled = visible but not started
//                  live      = students can attempt it now
//                  ended     = submissions closed
//  totalStudents→ Total students expected to appear
//  questions    → Array of question objects (see Section 4)
// ============================================================

const DB_EXAMS = [

  // ── EXAM 1 ──────────────────────────────────────────────
  {
    id: 1,
    title:           "Mid-Term Unit Test 1",
    subject:         "CSE-301",
    type:            "Mid-Term",
    date:            "2026-03-16",
    time:            "14:00",
    duration:        90,
    totalMarks:      50,
    negativeMarking: 0,
    instructions:    "Attempt all questions. No electronic devices allowed. Each MCQ carries 2–3 marks.",
    status:          "live",
    totalStudents:   60,
    questions: [
      {
        text:    "Which data structure uses LIFO (Last In First Out) principle?",
        options: ["Queue", "Stack", "Linked List", "Binary Tree"],
        correct: 1,   // 0 = A, 1 = B, 2 = C, 3 = D
        marks:   2
      },
      {
        text:    "What is the time complexity of Binary Search on a sorted array?",
        options: ["O(n)", "O(n²)", "O(log n)", "O(1)"],
        correct: 2,
        marks:   2
      },
      {
        text:    "In a linked list, what does each node contain?",
        options: [
          "Only data",
          "Only pointer to next",
          "Data and pointer to next node",
          "Index and data"
        ],
        correct: 2,
        marks:   2
      },
      {
        text:    "Which traversal of a Binary Search Tree gives nodes in sorted order?",
        options: ["Preorder", "Postorder", "Inorder", "Level Order"],
        correct: 2,
        marks:   3
      },
      {
        text:    "What is the worst-case time complexity of Quick Sort?",
        options: ["O(n log n)", "O(n)", "O(n²)", "O(log n)"],
        correct: 2,
        marks:   3
      }
    ]
  },

  // ── EXAM 2 ──────────────────────────────────────────────
  {
    id: 2,
    title:           "Assignment Quiz 3",
    subject:         "CSE-304",
    type:            "Quiz / Assignment",
    date:            "2026-03-18",
    time:            "10:00",
    duration:        45,
    totalMarks:      25,
    negativeMarking: 0.25,   // -0.25 per wrong answer
    instructions:    "Read each question carefully. Negative marking is applicable.",
    status:          "scheduled",
    totalStudents:   58,
    questions: [
      {
        text:    "Which scheduling algorithm can cause starvation?",
        options: ["Round Robin", "FCFS", "Priority Scheduling", "SJF"],
        correct: 2,
        marks:   2
      },
      {
        text:    "What is a deadlock?",
        options: [
          "A process waiting for CPU",
          "Two or more processes waiting for each other indefinitely",
          "A memory overflow condition",
          "A page fault error"
        ],
        correct: 1,
        marks:   3
      },
      {
        text:    "Which page replacement algorithm suffers from Belady's Anomaly?",
        options: ["LRU", "Optimal", "FIFO", "LFU"],
        correct: 2,
        marks:   2
      },
      {
        text:    "Which of the following is NOT a necessary condition for deadlock?",
        options: [
          "Mutual Exclusion",
          "Hold and Wait",
          "Preemption",
          "Circular Wait"
        ],
        correct: 2,
        marks:   3
      }
    ]
  },

  // ── EXAM 3 ──────────────────────────────────────────────
  {
    id: 3,
    title:           "Practical Viva — Lab",
    subject:         "CSE-305L",
    type:            "Practical Viva",
    date:            "2026-03-20",
    time:            "09:00",
    duration:        60,
    totalMarks:      30,
    negativeMarking: 0,
    instructions:    "Demonstrate your SQL queries on the given schema. Explain your approach.",
    status:          "draft",
    totalStudents:   55,
    questions: [
      {
        text:    "Which SQL command removes all rows from a table without logging each deletion?",
        options: ["DELETE", "DROP", "TRUNCATE", "REMOVE"],
        correct: 2,
        marks:   3
      },
      {
        text:    "What does the FOREIGN KEY constraint enforce?",
        options: [
          "Uniqueness of column values",
          "Referential integrity between two tables",
          "Non-null values in a column",
          "Indexing of a column"
        ],
        correct: 1,
        marks:   3
      }
    ]
  },

  // ── EXAM 4 ──────────────────────────────────────────────
  {
    id: 4,
    title:           "End-Sem Theory Paper",
    subject:         "CSE-301",
    type:            "End-Semester",
    date:            "2026-02-28",
    time:            "09:00",
    duration:        180,
    totalMarks:      100,
    negativeMarking: 0,
    instructions:    "All questions are compulsory. Show all workings for partial credit.",
    status:          "ended",
    totalStudents:   60,
    questions: []    // Questions archived — results already recorded below
  }

];


// ============================================================
//  SECTION 4 — STUDENTS
//
//  Each student object has:
//  roll         → Roll number (string, shown in tables)
//  name         → Full name
//  examsTaken   → How many exams this student has attempted
//  totalExams   → Total exams they were supposed to appear in
//  avgScore     → Average percentage score (0–100)
//  attendance   → Attendance percentage (0–100)
//
//  Status is auto-calculated:
//    avgScore >= 60 AND attendance >= 75  → "Active"
//    avgScore >= 45 OR  attendance >= 60  → "At Risk"
//    Otherwise                            → "Probation"
// ============================================================

const DB_STUDENTS = [
  { roll: "2301", name: "Aditya Kulkarni",  examsTaken: 4, totalExams: 4, avgScore: 88, attendance: 92 },
  { roll: "2302", name: "Priya Sharma",     examsTaken: 4, totalExams: 4, avgScore: 74, attendance: 87 },
  { roll: "2303", name: "Rohan Deshmukh",  examsTaken: 3, totalExams: 4, avgScore: 58, attendance: 71 },
  { roll: "2304", name: "Neha Patil",       examsTaken: 4, totalExams: 4, avgScore: 82, attendance: 95 },
  { roll: "2305", name: "Saurabh Kale",     examsTaken: 2, totalExams: 4, avgScore: 43, attendance: 62 },
  { roll: "2306", name: "Ananya Joshi",     examsTaken: 4, totalExams: 4, avgScore: 79, attendance: 89 },
  { roll: "2307", name: "Karan Mehta",      examsTaken: 3, totalExams: 4, avgScore: 65, attendance: 78 },
  { roll: "2308", name: "Sneha Bansod",     examsTaken: 4, totalExams: 4, avgScore: 91, attendance: 97 },
  { roll: "2309", name: "Omkar Nikam",      examsTaken: 2, totalExams: 4, avgScore: 39, attendance: 55 },
  { roll: "2310", name: "Rutuja Chavan",    examsTaken: 4, totalExams: 4, avgScore: 70, attendance: 83 },
];


// ============================================================
//  SECTION 5 — PRE-EXISTING RESULT RECORDS
//
//  These are results for exams that have already been
//  conducted (status: "ended") or have existing submissions.
//
//  Key   → Must match the exam "id" from DB_EXAMS above
//  Value → Array of student result objects:
//    roll   → Student roll number
//    name   → Student name
//    score  → Marks obtained
//    total  → Maximum marks for the exam
//    time   → Time taken as a string, e.g. "72 min"
//
//  TIP: You can leave this as {} if starting fresh.
//       New results are added automatically when students
//       submit exams through the "Take Exam" page.
// ============================================================

const DB_RESULTS = {

  // Results for Exam id:1 (Mid-Term Unit Test 1)
  1: [
    { roll: "2301", name: "Aditya Kulkarni",  score: 44, total: 50, time: "72 min" },
    { roll: "2302", name: "Priya Sharma",     score: 37, total: 50, time: "88 min" },
    { roll: "2303", name: "Rohan Deshmukh",  score: 29, total: 50, time: "90 min" },
    { roll: "2304", name: "Neha Patil",       score: 41, total: 50, time: "85 min" },
    { roll: "2305", name: "Saurabh Kale",     score: 22, total: 50, time: "90 min" },
    { roll: "2306", name: "Ananya Joshi",     score: 39, total: 50, time: "80 min" },
    { roll: "2308", name: "Sneha Bansod",     score: 47, total: 50, time: "65 min" },
  ],

  // Results for Exam id:4 (End-Sem Theory Paper)
  4: [
    { roll: "2301", name: "Aditya Kulkarni",  score: 88,  total: 100, time: "170 min" },
    { roll: "2302", name: "Priya Sharma",     score: 74,  total: 100, time: "165 min" },
    { roll: "2303", name: "Rohan Deshmukh",  score: 58,  total: 100, time: "180 min" },
    { roll: "2304", name: "Neha Patil",       score: 82,  total: 100, time: "160 min" },
    { roll: "2305", name: "Saurabh Kale",     score: 43,  total: 100, time: "180 min" },
    { roll: "2306", name: "Ananya Joshi",     score: 79,  total: 100, time: "158 min" },
    { roll: "2307", name: "Karan Mehta",      score: 65,  total: 100, time: "175 min" },
    { roll: "2308", name: "Sneha Bansod",     score: 91,  total: 100, time: "150 min" },
  ]

};


// ============================================================
//  ✋ STOP HERE — Do not edit below this line.
//  The lines below just make the data available to app.js.
// ============================================================

// Attach subject name lookup to each exam on load
DB_EXAMS.forEach(exam => {
  const subject = DB_SUBJECTS.find(s => s.code === exam.subject);
  exam.subjectName = subject ? subject.name : exam.subject;
});

// Deep-clone results so live session results don't corrupt the original
const DB_RESULTS_LIVE = JSON.parse(JSON.stringify(DB_RESULTS));
