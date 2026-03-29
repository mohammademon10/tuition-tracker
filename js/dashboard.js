/**
 * dashboard.js
 * Renders student cards, handles search, month filter, delete, reset, and logout.
 * Depends on: js/utils.js (TT namespace)
 */

(function () {
  'use strict';

  // ── Auth guard ──
  if (TT.requireAuth()) return;

  // ── DOM cache ──
  const studentsGrid = document.getElementById('studentsGrid');
  const searchInput  = document.getElementById('searchInput');
  const monthFilter  = document.getElementById('monthFilter');
  const logoutBtn    = document.getElementById('logoutBtn');
  const resetAllBtn  = document.getElementById('resetAllBtn');
  const navUserEmail = document.getElementById('navUserEmail');

  // Stats
  const statTotal    = document.getElementById('statTotalStudents');
  const statSubjects = document.getElementById('statTotalSubjects');
  const statDays     = document.getElementById('statTotalDays');
  const statFees     = document.getElementById('statTotalFees');

  // Delete modal
  const deleteModal      = document.getElementById('deleteModal');
  const deleteModalText  = document.getElementById('deleteModalText');
  const deleteCancelBtn  = document.getElementById('deleteCancelBtn');
  const deleteConfirmBtn = document.getElementById('deleteConfirmBtn');

  // Reset modal
  const resetModal      = document.getElementById('resetModal');
  const resetCancelBtn  = document.getElementById('resetCancelBtn');
  const resetConfirmBtn = document.getElementById('resetConfirmBtn');

  let deleteTargetId = null;

  // ── Init ──
  navUserEmail.textContent = TT.getUserName();
  render();

  // ── Event listeners ──
  searchInput.addEventListener('input', render);
  monthFilter.addEventListener('change', render);
  logoutBtn.addEventListener('click', function () { TT.logout(); });
  resetAllBtn.addEventListener('click', function () { resetModal.classList.add('active'); });
  resetCancelBtn.addEventListener('click', function () { resetModal.classList.remove('active'); });
  resetConfirmBtn.addEventListener('click', resetAll);
  deleteCancelBtn.addEventListener('click', function () { deleteModal.classList.remove('active'); deleteTargetId = null; });
  deleteConfirmBtn.addEventListener('click', confirmDelete);

  // Close modals on overlay click
  deleteModal.addEventListener('click', function (e) {
    if (e.target === deleteModal) { deleteModal.classList.remove('active'); deleteTargetId = null; }
  });
  resetModal.addEventListener('click', function (e) {
    if (e.target === resetModal) { resetModal.classList.remove('active'); }
  });

  // ── Core Functions ──

  /**
   * Render the dashboard: stats + student cards.
   */
  function render() {
    const students = TT.getStudents();
    const query    = searchInput.value.toLowerCase().trim();
    const month    = monthFilter.value;

    // Filter
    const filtered = students.filter(function (s) {
      const matchesSearch = s.name.toLowerCase().includes(query) || s.subject.toLowerCase().includes(query);
      const matchesMonth  = !month || s.month === month;
      return matchesSearch && matchesMonth;
    });

    // Update stats (show stats for ALL students, not just filtered)
    updateStats(students);

    // Render cards
    if (filtered.length === 0) {
      studentsGrid.innerHTML = renderEmptyState(query || month);
    } else {
      studentsGrid.innerHTML = filtered.map(function (s) {
        return renderStudentCard(s);
      }).join('');
    }

    // Bind card actions
    bindCardActions();
  }

  /**
   * Update the stats row.
   * @param {Array} students
   */
  function updateStats(students) {
    statTotal.textContent = students.length;

    // Unique subjects
    const subjects = [];
    students.forEach(function (s) {
      if (subjects.indexOf(s.subject) === -1) subjects.push(s.subject);
    });
    statSubjects.textContent = subjects.length;

    // Total days
    const totalDays = students.reduce(function (sum, s) { return sum + (parseInt(s.totalDays, 10) || 0); }, 0);
    statDays.textContent = totalDays;

    // Total fees
    const totalFees = students.reduce(function (sum, s) { return sum + (parseFloat(s.fee) || 0); }, 0);
    statFees.textContent = '৳' + totalFees.toLocaleString();
  }

  /**
   * Render a single student card.
   * @param {Object} s — student object
   * @returns {string} HTML string
   */
  function renderStudentCard(s) {
    return '<div class="student-card" data-id="' + s.id + '">' +
      '<div class="student-card__header">' +
        '<div class="student-card__avatar">' + TT.getInitials(s.name) + '</div>' +
        '<div class="student-card__meta">' +
          '<div class="student-card__name">' + TT.escapeHtml(s.name) + '</div>' +
          '<div class="student-card__subject">' + TT.escapeHtml(s.subject) + '</div>' +
        '</div>' +
        '<span class="student-card__badge">' + TT.escapeHtml(s.month) + '</span>' +
      '</div>' +
      '<div class="student-card__body">' +
        '<div class="student-card__details">' +
          '<div class="student-card__detail">' +
            '<span class="student-card__detail-label">Monthly Fee</span>' +
            '<span class="student-card__detail-value">৳' + Number(s.fee).toLocaleString() + '</span>' +
          '</div>' +
          '<div class="student-card__detail">' +
            '<span class="student-card__detail-label">Teaching Days</span>' +
            '<span class="student-card__detail-value">' + s.totalDays + ' days</span>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="student-card__footer">' +
        '<a href="student-tracker.html?id=' + s.id + '" class="btn btn-primary btn-sm"><i class="fas fa-eye" aria-hidden="true"></i> Tracker</a>' +
        '<a href="add-student.html?edit=' + s.id + '" class="btn btn-secondary btn-sm"><i class="fas fa-edit" aria-hidden="true"></i> Edit</a>' +
        '<button class="btn btn-danger btn-sm delete-btn" data-id="' + s.id + '" data-name="' + TT.escapeHtml(s.name) + '" aria-label="Delete ' + TT.escapeHtml(s.name) + '"><i class="fas fa-trash-alt" aria-hidden="true"></i></button>' +
      '</div>' +
    '</div>';
  }

  /**
   * Render empty state HTML.
   * @param {string} hasFilter
   * @returns {string}
   */
  function renderEmptyState(hasFilter) {
    if (hasFilter) {
      return '<div class="empty-state">' +
        '<div class="empty-state__icon"><i class="fas fa-search"></i></div>' +
        '<h3 class="empty-state__title">No Students Found</h3>' +
        '<p class="empty-state__text">Try a different search or filter.</p>' +
      '</div>';
    }
    return '<div class="empty-state">' +
      '<div class="empty-state__icon"><i class="fas fa-user-plus"></i></div>' +
      '<h3 class="empty-state__title">No Students Yet</h3>' +
      '<p class="empty-state__text">Add your first student to get started.</p>' +
      '<a href="add-student.html" class="btn btn-primary"><i class="fas fa-plus"></i> Add Student</a>' +
    '</div>';
  }

  /**
   * Bind action buttons inside rendered cards.
   */
  function bindCardActions() {
    document.querySelectorAll('.delete-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        deleteTargetId = this.getAttribute('data-id');
        const name = this.getAttribute('data-name');
        deleteModalText.textContent = 'Are you sure you want to delete "' + name + '"? This action cannot be undone.';
        deleteModal.classList.add('active');
      });
    });
  }

  /**
   * Confirm delete action.
   */
  function confirmDelete() {
    if (!deleteTargetId) return;

    const students = TT.getStudents().filter(function (s) { return s.id !== deleteTargetId; });
    TT.saveStudents(students);
    TT.removeTrackerData(deleteTargetId);

    deleteModal.classList.remove('active');
    deleteTargetId = null;
    render();
    TT.showToast('Student deleted successfully.', 'success');
  }

  /**
   * Reset all student data.
   */
  function resetAll() {
    const students = TT.getStudents();
    students.forEach(function (s) {
      TT.removeTrackerData(s.id);
    });
    TT.saveStudents([]);
    resetModal.classList.remove('active');
    render();
    TT.showToast('All data has been reset.', 'success');
  }
})();
