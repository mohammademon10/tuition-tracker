/**
 * tracker.js
 * Manages the per-student class tracker:
 *  - Generates dynamic rows based on totalDays
 *  - Date & status inputs with real-time summary
 *  - Save, reset, print, and PDF download
 * Depends on: js/utils.js (TT namespace)
 */

(function () {
  'use strict';

  // ── Auth guard ──
  if (TT.requireAuth()) return;

  // ── Get student ID from URL ──
  const params    = new URLSearchParams(window.location.search);
  const studentId = params.get('id');

  if (!studentId) {
    window.location.href = 'dashboard.html';
    return;
  }

  // ── Find student ──
  const student = TT.getStudentById(studentId);
  if (!student) {
    window.location.href = 'dashboard.html';
    return;
  }

  // ── DOM cache ──
  const trackerName     = document.getElementById('trackerName');
  const trackerSubject  = document.getElementById('trackerSubject');
  const trackerMonth    = document.getElementById('trackerMonth');
  const trackerFee      = document.getElementById('trackerFee');
  const trackerDays     = document.getElementById('trackerDays');
  const trackerBody     = document.getElementById('trackerBody');
  const saveBtn         = document.getElementById('saveTrackerBtn');
  const printBtn        = document.getElementById('printBtn');
  const downloadBtn     = document.getElementById('downloadBtn');
  const resetTrackerBtn = document.getElementById('resetTrackerBtn');

  // Summary elements
  const sumTotal   = document.getElementById('sumTotal');
  const sumDone    = document.getElementById('sumDone');
  const sumAbsent  = document.getElementById('sumAbsent');
  const sumCancel  = document.getElementById('sumCancel');
  const sumPending = document.getElementById('sumPending');

  // Reset modal
  const resetModal      = document.getElementById('resetModal');
  const resetCancelBtn  = document.getElementById('resetCancelBtn');
  const resetConfirmBtn = document.getElementById('resetConfirmBtn');

  // ── Populate header ──
  document.title = student.name + ' - Tracker | Tuition Tracker';
  trackerName.textContent    = student.name;
  trackerSubject.textContent = student.subject;
  trackerMonth.textContent   = student.month;
  trackerFee.textContent     = '৳' + Number(student.fee).toLocaleString();
  trackerDays.textContent    = student.totalDays;

  // ── Load tracker data ──
  let trackerData = TT.loadTrackerData(studentId, student.totalDays);
  renderTable();
  updateSummary();

  // ── Event listeners ──
  saveBtn.addEventListener('click', saveTracker);
  printBtn.addEventListener('click', printTracker);
  downloadBtn.addEventListener('click', downloadPDF);
  resetTrackerBtn.addEventListener('click', function () { resetModal.classList.add('active'); });
  resetCancelBtn.addEventListener('click', function () { resetModal.classList.remove('active'); });
  resetConfirmBtn.addEventListener('click', doReset);
  resetModal.addEventListener('click', function (e) {
    if (e.target === resetModal) resetModal.classList.remove('active');
  });

  // ── Functions ──

  /**
   * Render the tracker table rows.
   */
  function renderTable() {
    let html = '';
    for (let i = 0; i < trackerData.length; i++) {
      const row     = trackerData[i];
      const classNo = i + 1;
      const S       = TT.STATUS;

      html += '<tr>' +
        '<td class="class-no">' + String(classNo).padStart(2, '0') + '</td>' +
        '<td><input type="date" id="date_' + i + '" value="' + (row.date || '') + '" data-index="' + i + '" class="tracker-date" aria-label="Date for class ' + classNo + '"></td>' +
        '<td>' +
          '<select id="status_' + i + '" data-index="' + i + '" class="tracker-status" aria-label="Status for class ' + classNo + '">' +
            '<option value="' + S.PENDING + '"' + (row.status === S.PENDING ? ' selected' : '') + '>⏳ Pending</option>' +
            '<option value="' + S.DONE    + '"' + (row.status === S.DONE    ? ' selected' : '') + '>✅ Done</option>' +
            '<option value="' + S.ABSENT  + '"' + (row.status === S.ABSENT  ? ' selected' : '') + '>❌ Absent</option>' +
            '<option value="' + S.CANCEL  + '"' + (row.status === S.CANCEL  ? ' selected' : '') + '>🚫 Cancel</option>' +
          '</select>' +
        '</td>' +
      '</tr>';
    }

    trackerBody.innerHTML = html;

    // Bind change events
    document.querySelectorAll('.tracker-date').forEach(function (inp) {
      inp.addEventListener('change', onFieldChange);
    });
    document.querySelectorAll('.tracker-status').forEach(function (sel) {
      sel.addEventListener('change', onFieldChange);
    });
  }

  /**
   * Handle any field change: update data and summary in real-time.
   */
  function onFieldChange() {
    const idx = parseInt(this.getAttribute('data-index'), 10);
    if (this.classList.contains('tracker-date')) {
      trackerData[idx].date = this.value;
    } else {
      trackerData[idx].status = this.value;
    }
    updateSummary();
    autoSave();
  }

  /**
   * Debounced auto-save to localStorage.
   */
  let autoSaveTimer = null;
  function autoSave() {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(function () {
      TT.saveTrackerData(studentId, trackerData);
    }, 500);
  }

  /**
   * Update summary counts.
   */
  function updateSummary() {
    const S = TT.STATUS;
    let done = 0, absent = 0, cancel = 0, pending = 0;

    trackerData.forEach(function (row) {
      switch (row.status) {
        case S.DONE:    done++;    break;
        case S.ABSENT:  absent++;  break;
        case S.CANCEL:  cancel++;  break;
        default:        pending++; break;
      }
    });

    sumTotal.textContent   = trackerData.length;
    sumDone.textContent    = done;
    sumAbsent.textContent  = absent;
    sumCancel.textContent  = cancel;
    sumPending.textContent = pending;
  }

  /**
   * Save tracker data (manual button).
   */
  function saveTracker() {
    TT.saveTrackerData(studentId, trackerData);
    TT.showToast('Tracker saved successfully!', 'success');
  }

  /**
   * Reset tracker data to defaults.
   */
  function doReset() {
    trackerData = [];
    for (let i = 0; i < student.totalDays; i++) {
      trackerData.push({ date: '', status: TT.STATUS.PENDING });
    }
    TT.saveTrackerData(studentId, trackerData);
    renderTable();
    updateSummary();
    resetModal.classList.remove('active');
    TT.showToast('Tracker has been reset.', 'success');
  }

  /**
   * Print the tracker page.
   */
  function printTracker() {
    window.print();
  }

  /**
   * Download tracker as PDF (uses browser print dialog).
   */
  function downloadPDF() {
    TT.showToast('Use the print dialog to save as PDF', 'info');
    setTimeout(function () {
      window.print();
    }, 600);
  }
})();
