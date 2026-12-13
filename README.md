# EduEval Pro

A browser-based exam and evaluation module for a college ERP. Faculty/admins create MCQ exams, publish them and take them live, and students sit timed exams that get graded automatically. Everything runs in the browser, no backend needed.

## Features

- Login with two roles: admin (faculty) and student
- Dashboard with evaluation overview, score distribution and subject-wise averages
- Create exams and add MCQ questions with an answer key (admin)
- Exam lifecycle: draft, published, live, ended
- Timed exam screen with question navigation
- Auto-grading on submit, with results per exam and per student
- Student list with exam stats and attendance (admin)
- Export results to PDF

## Tech

- HTML, CSS, vanilla JavaScript
- `localStorage` for users, exams, questions and results
- `data.js` holds the seed data (college info, subjects, exams, students, past results), so you can change the demo content without touching the app code

## Project structure

```
index.html     UI and styles
app.js         app logic (views, exams, timer, grading, results)
data.js        seed data / config
js/auth.js     login and register
js/storage.js  localStorage helpers and demo users
```

## Running it

No install needed. Clone the repo and open `index.html` in your browser.

Demo logins (seeded on first load, see `js/storage.js`):

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@test.com | 123456 |
| Student | rohit@test.com | 123456 |

## Notes

This is a front-end prototype: auth and data live in the browser's `localStorage`, so it isn't meant for real exams as is.
