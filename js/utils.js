/**
 * utils.js
 * Shared utility functions for the Tuition Tracker application.
 * Supports multi-teacher accounts with isolated data per teacher.
 * This module is loaded before any page-specific scripts.
 */

/* eslint-env browser */
/* exported TT */

/**
 * @namespace TT
 * Tuition Tracker global namespace — all shared utilities live here.
 */
const TT = (function () {
  'use strict';

  // ── Constants ──
  const STORAGE_KEYS = {
    TEACHERS:    'ctt_teachers',       // Array of teacher objects
    CURRENT_ID:  'ctt_current_tid',    // Currently logged-in teacher ID
    STUDENTS:    'ctt_students_',      // append teacher id
    TRACKER:     'ctt_tracker_'        // append student id
  };

  const STATUS = {
    PENDING: 'Pending',
    DONE:    'Done',
    ABSENT:  'Absent',
    CANCEL:  'Cancel'
  };

  const TOAST_ICONS = {
    success: 'fa-check-circle',
    error:   'fa-times-circle',
    info:    'fa-info-circle'
  };

  // ── Security: Simple hash for password storage ──

  /**
   * Simple hash function for password storage.
   * NOT cryptographically secure — suitable for client-side demo only.
   * @param {string} str
   * @returns {string}
   */
  function simpleHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    // Second pass with salt for additional obfuscation
    let hash2 = 5381;
    for (let i = 0; i < str.length; i++) {
      hash2 = ((hash2 << 5) + hash2) + str.charCodeAt(i);
      hash2 = hash2 & hash2;
    }
    return 'h_' + (hash >>> 0).toString(36) + '_' + (hash2 >>> 0).toString(36);
  }

  // ── Safe localStorage wrappers ──

  /**
   * Safely write to localStorage with error handling.
   * @param {string} key
   * @param {*} value
   * @returns {boolean} success
   */
  function safeSetItem(key, value) {
    try {
      localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('localStorage write failed for key "' + key + '":', e);
      return false;
    }
  }

  /**
   * Safely read & parse JSON from localStorage.
   * @param {string} key
   * @param {*} [fallback=[]]
   * @returns {*}
   */
  function safeGetJSON(key, fallback) {
    fallback = arguments.length > 1 ? fallback : [];
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.error('localStorage read failed for key "' + key + '":', e);
      return fallback;
    }
  }

  // ── Seed default teacher on first load ──
  (function seedDefaults() {
    var teachers = safeGetJSON(STORAGE_KEYS.TEACHERS, []);
    if (teachers.length === 0) {
      teachers.push({
        id:        'teacher_default',
        name:      'Admin',
        email:     'admin@gmail.com',
        password:  simpleHash('12345'),
        createdAt: new Date().toISOString()
      });
      safeSetItem(STORAGE_KEYS.TEACHERS, teachers);

      // Migrate any legacy data from old single-user format
      try {
        var legacyStudents = JSON.parse(localStorage.getItem('ctt_students'));
        if (legacyStudents && legacyStudents.length > 0) {
          safeSetItem(STORAGE_KEYS.STUDENTS + 'teacher_default', legacyStudents);
          localStorage.removeItem('ctt_students');
        }
      } catch (e) { /* no legacy data */ }

      // Migrate old session keys
      if (localStorage.getItem('ctt_logged_in') === 'true') {
        localStorage.setItem(STORAGE_KEYS.CURRENT_ID, 'teacher_default');
        localStorage.removeItem('ctt_logged_in');
        localStorage.removeItem('ctt_user_email');
      }
    }
  })();

  // ── Teacher Management ──

  /**
   * Get all registered teachers.
   * @returns {Array<Object>}
   */
  function getTeachers() {
    return safeGetJSON(STORAGE_KEYS.TEACHERS, []);
  }

  /**
   * Save teachers array to localStorage.
   * @param {Array<Object>} teachers
   */
  function saveTeachers(teachers) {
    if (!safeSetItem(STORAGE_KEYS.TEACHERS, teachers)) {
      showToast('Failed to save account data.', 'error');
    }
  }

  /**
   * Find a teacher by email (case-insensitive).
   * @param {string} email
   * @returns {Object|null}
   */
  function findTeacherByEmail(email) {
    return getTeachers().find(function (t) {
      return t.email.toLowerCase() === email.toLowerCase();
    }) || null;
  }

  /**
   * Validate an email address format.
   * @param {string} email
   * @returns {boolean}
   */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  /**
   * Register a new teacher account.
   * @param {string} name
   * @param {string} email
   * @param {string} password
   * @returns {{success: boolean, message: string}}
   */
  function registerTeacher(name, email, password) {
    var cleanName  = name.trim().replace(/\s+/g, ' ');
    var cleanEmail = email.trim().toLowerCase();

    // Validate name
    if (cleanName.length < 2) {
      return { success: false, message: 'Name must be at least 2 characters.' };
    }

    // Validate email format
    if (!isValidEmail(cleanEmail)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }

    // Validate password length
    if (password.length < 4) {
      return { success: false, message: 'Password must be at least 4 characters.' };
    }

    var teachers = getTeachers();

    // Check if email already exists
    var existing = teachers.find(function (t) {
      return t.email.toLowerCase() === cleanEmail;
    });
    if (existing) {
      return { success: false, message: 'An account with this email already exists.' };
    }

    var newTeacher = {
      id:        'teacher_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      name:      cleanName,
      email:     cleanEmail,
      password:  simpleHash(password),
      createdAt: new Date().toISOString()
    };

    teachers.push(newTeacher);
    saveTeachers(teachers);

    return { success: true, message: 'Account created successfully!' };
  }

  // ── Auth ──

  /**
   * Get the currently logged-in teacher's ID.
   * @returns {string|null}
   */
  function getCurrentTeacherId() {
    return localStorage.getItem(STORAGE_KEYS.CURRENT_ID) || null;
  }

  /**
   * Get the currently logged-in teacher object.
   * @returns {Object|null}
   */
  function getCurrentTeacher() {
    var id = getCurrentTeacherId();
    if (!id) return null;
    return getTeachers().find(function (t) { return t.id === id; }) || null;
  }

  /**
   * Check if the user is currently logged in.
   * @returns {boolean}
   */
  function isLoggedIn() {
    return !!getCurrentTeacherId();
  }

  /**
   * Redirect to login page if user is not authenticated.
   * Returns true if redirect happened (caller should stop execution).
   * @returns {boolean}
   */
  function requireAuth() {
    if (!isLoggedIn()) {
      window.location.href = 'index.html';
      return true;
    }
    return false;
  }

  /**
   * Authenticate and log a teacher in.
   * @param {string} email
   * @param {string} password
   * @returns {{success: boolean, message: string}}
   */
  function login(email, password) {
    var teacher = findTeacherByEmail(email);
    if (!teacher) {
      return { success: false, message: 'No account found with this email.' };
    }
    if (teacher.password !== simpleHash(password)) {
      return { success: false, message: 'Incorrect password. Please try again.' };
    }

    localStorage.setItem(STORAGE_KEYS.CURRENT_ID, teacher.id);
    return { success: true, message: 'Login successful!' };
  }

  /**
   * Log the user out and redirect to login page.
   */
  function logout() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_ID);
    window.location.href = 'index.html';
  }

  /**
   * Get the logged-in teacher's display name.
   * @returns {string}
   */
  function getUserName() {
    var teacher = getCurrentTeacher();
    return teacher ? teacher.name : 'Teacher';
  }

  /**
   * Get the logged-in teacher's email.
   * @returns {string}
   */
  function getUserEmail() {
    var teacher = getCurrentTeacher();
    return teacher ? teacher.email : '';
  }

  // ── Student CRUD (scoped to current teacher) ──

  /**
   * Get the storage key for the current teacher's students.
   * @returns {string}
   */
  function _studentsKey() {
    return STORAGE_KEYS.STUDENTS + getCurrentTeacherId();
  }

  /**
   * Retrieve all students for the current teacher.
   * @returns {Array<Object>}
   */
  function getStudents() {
    return safeGetJSON(_studentsKey(), []);
  }

  /**
   * Save students array for the current teacher.
   * @param {Array<Object>} students
   */
  function saveStudents(students) {
    if (!safeSetItem(_studentsKey(), students)) {
      showToast('Failed to save data. Storage may be full.', 'error');
    }
  }

  /**
   * Find a student by their unique ID (within current teacher's data).
   * @param {string} id
   * @returns {Object|null}
   */
  function getStudentById(id) {
    return getStudents().find(function (s) { return s.id === id; }) || null;
  }

  /**
   * Generate a unique student ID.
   * @returns {string}
   */
  function generateId() {
    return 'stu_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
  }

  // ── Tracker Data ──

  /**
   * Load tracker data for a given student from localStorage.
   * Initialises missing rows if needed.
   * @param {string} studentId
   * @param {number} totalDays
   * @returns {Array<Object>}
   */
  function loadTrackerData(studentId, totalDays) {
    var key = STORAGE_KEYS.TRACKER + studentId;
    var data = safeGetJSON(key, []);

    if (data.length !== totalDays) {
      if (data.length > totalDays) {
        data = data.slice(0, totalDays);
      } else {
        while (data.length < totalDays) {
          data.push({ date: '', status: STATUS.PENDING });
        }
      }
      saveTrackerData(studentId, data);
    }

    return data;
  }

  /**
   * Save tracker data for a given student to localStorage.
   * @param {string} studentId
   * @param {Array<Object>} data
   */
  function saveTrackerData(studentId, data) {
    var key = STORAGE_KEYS.TRACKER + studentId;
    if (!safeSetItem(key, data)) {
      showToast('Failed to save tracker data. Storage may be full.', 'error');
    }
  }

  /**
   * Remove tracker data for a student.
   * @param {string} studentId
   */
  function removeTrackerData(studentId) {
    try {
      localStorage.removeItem(STORAGE_KEYS.TRACKER + studentId);
    } catch (e) {
      console.error('Failed to remove tracker data:', e);
    }
  }

  /**
   * Resize tracker data when total days changes.
   * @param {string} studentId
   * @param {number} newDays
   */
  function resizeTracker(studentId, newDays) {
    var key = STORAGE_KEYS.TRACKER + studentId;
    var data = safeGetJSON(key, []);

    if (data.length > newDays) {
      data = data.slice(0, newDays);
    } else {
      while (data.length < newDays) {
        data.push({ date: '', status: STATUS.PENDING });
      }
    }

    if (!safeSetItem(key, data)) {
      showToast('Failed to resize tracker data.', 'error');
    }
  }

  // ── UI Helpers ──

  /**
   * Show a toast notification.
   * @param {string} message
   * @param {'success'|'error'|'info'} [type='info']
   * @param {number} [durationMs=3000]
   */
  function showToast(message, type, durationMs) {
    type = type || 'info';
    durationMs = durationMs || 3000;

    var container = document.getElementById('toastContainer');
    if (!container) return;

    var toast = document.createElement('div');
    toast.className = 'toast toast--' + type;
    toast.setAttribute('role', 'alert');
    toast.innerHTML = '<i class="fas ' + (TOAST_ICONS[type] || TOAST_ICONS.info) + '" aria-hidden="true"></i> ' + escapeHtml(message);
    container.appendChild(toast);

    setTimeout(function () {
      toast.classList.add('toast-exit');
      setTimeout(function () { toast.remove(); }, 300);
    }, durationMs);
  }

  /**
   * Escape HTML entities for safe DOM insertion.
   * @param {string} str
   * @returns {string}
   */
  function escapeHtml(str) {
    var div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  /**
   * Generate initials from a full name (max 2 characters).
   * @param {string} name
   * @returns {string}
   */
  function getInitials(name) {
    return name
      .split(' ')
      .filter(function (w) { return w.length > 0; })
      .map(function (w) { return w.charAt(0); })
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  /**
   * Close a modal by removing its 'active' class.
   * Utility for keyboard dismiss.
   * @param {HTMLElement} modal
   */
  function closeModal(modal) {
    if (modal && modal.classList.contains('active')) {
      modal.classList.remove('active');
    }
  }

  /**
   * Set up global keyboard handler for Escape key to close modals.
   */
  function setupEscapeHandler() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var modals = document.querySelectorAll('.modal-overlay.active');
        modals.forEach(function (m) { closeModal(m); });
      }
    });
  }

  // Auto-setup Escape on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupEscapeHandler);
  } else {
    setupEscapeHandler();
  }

  // ── Public API ──
  return {
    STORAGE_KEYS:      STORAGE_KEYS,
    STATUS:            STATUS,

    // Teacher management
    getTeachers:       getTeachers,
    findTeacherByEmail: findTeacherByEmail,
    registerTeacher:   registerTeacher,
    getCurrentTeacher: getCurrentTeacher,
    isValidEmail:      isValidEmail,

    // Auth
    isLoggedIn:        isLoggedIn,
    requireAuth:       requireAuth,
    login:             login,
    logout:            logout,
    getUserName:       getUserName,
    getUserEmail:      getUserEmail,

    // Students
    getStudents:       getStudents,
    saveStudents:      saveStudents,
    getStudentById:    getStudentById,
    generateId:        generateId,

    // Tracker
    loadTrackerData:   loadTrackerData,
    saveTrackerData:   saveTrackerData,
    removeTrackerData: removeTrackerData,
    resizeTracker:     resizeTracker,

    // UI
    showToast:         showToast,
    escapeHtml:        escapeHtml,
    getInitials:       getInitials,
    closeModal:        closeModal
  };
})();
