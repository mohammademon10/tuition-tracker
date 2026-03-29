/**
 * student.js
 * Handles Add Student and Edit Student form logic.
 * Reads ?edit=<id> from the URL to switch to edit mode.
 * Depends on: js/utils.js (TT namespace)
 */

(function () {
  'use strict';

  // ── Auth guard ──
  if (TT.requireAuth()) return;

  // ── DOM ──
  const form       = document.getElementById('studentForm');
  const nameInput  = document.getElementById('studentName');
  const subInput   = document.getElementById('studentSubject');
  const monthInput = document.getElementById('studentMonth');
  const feeInput   = document.getElementById('studentFee');
  const daysInput  = document.getElementById('studentDays');
  const errorBox   = document.getElementById('formError');
  const errorText  = document.getElementById('formErrorText');
  const saveBtn    = document.getElementById('saveBtn');
  const pageTitle  = document.getElementById('pageTitle');
  const pageSub    = document.getElementById('pageSubtitle');

  // ── Check edit mode ──
  const params = new URLSearchParams(window.location.search);
  const editId = params.get('edit');
  let isEdit   = false;

  if (editId) {
    isEdit = true;
    pageTitle.textContent = 'Edit Student';
    pageSub.textContent   = 'Update the student details below';
    saveBtn.innerHTML     = '<i class="fas fa-save"></i> Update Student';
    document.title        = 'Edit Student | Tuition Tracker';

    // Populate form with existing data
    const student = TT.getStudentById(editId);
    if (student) {
      nameInput.value  = student.name;
      subInput.value   = student.subject;
      monthInput.value = student.month;
      feeInput.value   = student.fee;
      daysInput.value  = student.totalDays;
    } else {
      // Student not found — redirect
      window.location.href = 'dashboard.html';
      return;
    }
  }

  // ── Form submit ──
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorBox.classList.remove('visible');

    const name  = nameInput.value.trim();
    const sub   = subInput.value.trim();
    const month = monthInput.value;
    const fee   = feeInput.value.trim();
    const days  = daysInput.value.trim();

    // Validation
    if (!name || !sub || !month || !fee || !days) {
      showError('Please fill in all required fields.');
      return;
    }

    const parsedDays = parseInt(days, 10);
    if (parsedDays < 1 || parsedDays > 31) {
      showError('Teaching days must be between 1 and 31.');
      return;
    }

    let students = TT.getStudents();

    if (isEdit) {
      // Update existing student
      let oldStudent = null;
      students = students.map(function (s) {
        if (s.id === editId) {
          oldStudent = Object.assign({}, s);
          s.name      = name;
          s.subject   = sub;
          s.month     = month;
          s.fee       = parseFloat(fee);
          s.totalDays = parsedDays;
        }
        return s;
      });

      // If total days changed, resize tracker data
      if (oldStudent && oldStudent.totalDays !== parsedDays) {
        TT.resizeTracker(editId, parsedDays);
      }
    } else {
      // Create new student
      const newStudent = {
        id:        TT.generateId(),
        name:      name,
        subject:   sub,
        month:     month,
        fee:       parseFloat(fee),
        totalDays: parsedDays,
        createdAt: new Date().toISOString()
      };
      students.push(newStudent);
    }

    TT.saveStudents(students);

    // Show brief success toast, then redirect
    TT.showToast(isEdit ? 'Student updated!' : 'Student added!', 'success');

    setTimeout(function () {
      window.location.href = 'dashboard.html';
    }, 800);
  });

  /**
   * Display a form error message.
   * @param {string} msg
   */
  function showError(msg) {
    errorText.textContent = msg;
    errorBox.classList.add('visible');
  }
})();
