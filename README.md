# Tuition Tracker 📚

A modern, responsive web application for managing tuition students, tracking classes, and monitoring teaching progress. Supports **multiple teacher accounts** with isolated data. Built with vanilla HTML, CSS, and JavaScript — no frameworks, no build tools.

![Status](https://img.shields.io/badge/status-active-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

---

## ✨ Features

- **🔐 Multi-Teacher Auth** — Sign Up / Sign In with per-teacher data isolation
- **📊 Dashboard** — Overview of all students with live stats (total students, subjects, teaching days, fees)
- **➕ Add / Edit Students** — Full CRUD for student records (name, subject, month, fee, teaching days)
- **📅 Class Tracker** — Per-student class schedule with date & status tracking (Done, Absent, Cancel, Pending)
- **🔍 Search & Filter** — Real-time search by name/subject + month filter
- **🖨️ Print / PDF** — Print-optimised layout with browser Print-to-PDF support
- **📱 Responsive** — Works on desktop, tablet, and mobile
- **♿ Accessible** — ARIA roles, keyboard navigation, screen reader support

---

## 📁 Project Structure

```
tuition-tracker/
├── index.html              Login / Sign Up page
├── dashboard.html           Student list + stats
├── add-student.html         Add / Edit student form
├── student-tracker.html     Per-student class tracker
├── README.md                This file
├── .gitignore               Git ignore rules
│
├── css/
│   ├── variables.css        Design tokens (colors, shadows, radii)
│   ├── base.css             CSS reset, body, typography, utilities
│   ├── components.css       Buttons, forms, navbar, modals, toasts
│   ├── responsive.css       Media queries + print styles
│   └── pages/
│       ├── login.css        Login / Sign Up page styles
│       ├── dashboard.css    Dashboard + Add Student styles
│       └── tracker.css      Student tracker page styles
│
├── js/
│   ├── utils.js             Shared TT namespace (auth, CRUD, UI helpers)
│   ├── login.js             Sign In / Sign Up form logic
│   ├── dashboard.js         Dashboard rendering + actions
│   ├── student.js           Add / Edit student form logic
│   └── tracker.js           Class tracker logic
│
└── assets/
    └── favicon.svg          App favicon
```

---

## 🚀 Getting Started

1. **Clone or download** the project
2. **Open `index.html`** in any modern browser
3. **Sign Up** to create a new teacher account, or use the demo credentials below

> No server, no build step, no dependencies to install. Just open and go.

---

## 🛠️ Tech Stack

| Layer     | Technology                                                    |
|-----------|---------------------------------------------------------------|
| Structure | HTML5 (semantic, ARIA)                                        |
| Styling   | Vanilla CSS (custom properties, BEM naming)                   |
| Logic     | Vanilla JavaScript (ES6+, IIFE modules, TT namespace)        |
| Icons     | [Font Awesome 6.5](https://fontawesome.com/) (CDN)            |
| Fonts     | [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts)|
| Storage   | Browser `localStorage` (teacher-scoped)                       |

---

## 📋 Demo Credentials

A default admin account is seeded on first load:

| Field    | Value             |
|----------|-------------------|
| Email    | admin@gmail.com   |
| Password | 12345             |

You can also create new teacher accounts using the **Sign Up** tab on the login page.

---

## 🔒 Data Isolation

Each teacher's data is stored separately in `localStorage`:
- Students: `ctt_students_<teacherId>`
- Tracker: `ctt_tracker_<studentId>`
- Passwords are hashed before storage (client-side hash)

> ⚠️ This is a demo application. For production use, implement server-side authentication and database storage.

---

## 🌐 Browser Support

- ✅ Chrome 80+
- ✅ Firefox 80+
- ✅ Safari 14+
- ✅ Edge 80+
- ❌ Internet Explorer (not supported)

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
