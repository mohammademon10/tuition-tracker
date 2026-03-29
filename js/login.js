/**
 * login.js
 * Handles sign-in and sign-up form logic with tabbed UI.
 * Depends on: js/utils.js (TT namespace)
 */

(function () {
  'use strict';

  // ── Redirect if already logged in ──
  if (TT.isLoggedIn()) {
    window.location.href = 'dashboard.html';
    return;
  }

  // ── Tab switching ──
  const tabLogin  = document.getElementById('tabLogin');
  const tabSignup = document.getElementById('tabSignup');
  const loginPanel  = document.getElementById('loginPanel');
  const signupPanel = document.getElementById('signupPanel');

  function switchTab(activeTab, inactiveTab, activePanel, inactivePanel) {
    activeTab.classList.add('active');
    activeTab.setAttribute('aria-selected', 'true');
    inactiveTab.classList.remove('active');
    inactiveTab.setAttribute('aria-selected', 'false');
    activePanel.classList.add('active');
    activePanel.removeAttribute('hidden');
    inactivePanel.classList.remove('active');
    inactivePanel.setAttribute('hidden', '');
  }

  tabLogin.addEventListener('click', function () {
    switchTab(tabLogin, tabSignup, loginPanel, signupPanel);
  });

  tabSignup.addEventListener('click', function () {
    switchTab(tabSignup, tabLogin, signupPanel, loginPanel);
  });

  // Allow keyboard navigation between tabs
  tabLogin.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      tabSignup.click();
      tabSignup.focus();
    }
  });

  tabSignup.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      tabLogin.click();
      tabLogin.focus();
    }
  });

  // ── LOGIN FORM ──
  const loginForm  = document.getElementById('loginForm');
  const loginEmail = document.getElementById('loginEmail');
  const loginPass  = document.getElementById('loginPassword');
  const loginError = document.getElementById('loginError');
  const loginErrorText = document.getElementById('loginErrorText');
  const loginBtn   = document.getElementById('loginBtn');

  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    loginError.classList.remove('visible');

    const email    = loginEmail.value.trim();
    const password = loginPass.value;

    if (!email || !password) {
      showLoginError('Please fill in all fields.');
      return;
    }

    // Animate button
    loginBtn.disabled = true;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Signing in...';

    setTimeout(function () {
      const result = TT.login(email, password);

      if (result.success) {
        window.location.href = 'dashboard.html';
      } else {
        showLoginError(result.message);
        loginBtn.disabled = false;
        loginBtn.innerHTML = '<i class="fas fa-sign-in-alt" aria-hidden="true"></i> Sign In';
      }
    }, 500);
  });

  function showLoginError(msg) {
    loginErrorText.textContent = msg;
    loginError.classList.add('visible');
    loginError.style.animation = 'none';
    requestAnimationFrame(function () { loginError.style.animation = ''; });
  }

  // ── SIGNUP FORM ──
  const signupForm  = document.getElementById('signupForm');
  const signupName  = document.getElementById('signupName');
  const signupEmail = document.getElementById('signupEmail');
  const signupPass  = document.getElementById('signupPassword');
  const signupConfirm = document.getElementById('signupConfirmPassword');
  const signupError = document.getElementById('signupError');
  const signupErrorText = document.getElementById('signupErrorText');
  const signupBtn   = document.getElementById('signupBtn');

  signupForm.addEventListener('submit', function (e) {
    e.preventDefault();
    signupError.classList.remove('visible');

    const name     = signupName.value.trim();
    const email    = signupEmail.value.trim();
    const password = signupPass.value;
    const confirm  = signupConfirm.value;

    if (!name || !email || !password || !confirm) {
      showSignupError('Please fill in all fields.');
      return;
    }

    if (name.length < 2) {
      showSignupError('Name must be at least 2 characters.');
      return;
    }

    if (!TT.isValidEmail(email)) {
      showSignupError('Please enter a valid email address.');
      return;
    }

    if (password.length < 4) {
      showSignupError('Password must be at least 4 characters.');
      return;
    }

    if (password !== confirm) {
      showSignupError('Passwords do not match.');
      return;
    }

    // Animate button
    signupBtn.disabled = true;
    signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> Creating account...';

    setTimeout(function () {
      const result = TT.registerTeacher(name, email, password);

      if (result.success) {
        // Auto-login after signup
        TT.login(email, password);
        window.location.href = 'dashboard.html';
      } else {
        showSignupError(result.message);
        signupBtn.disabled = false;
        signupBtn.innerHTML = '<i class="fas fa-user-plus" aria-hidden="true"></i> Create Account';
      }
    }, 500);
  });

  function showSignupError(msg) {
    signupErrorText.textContent = msg;
    signupError.classList.add('visible');
    signupError.style.animation = 'none';
    requestAnimationFrame(function () { signupError.style.animation = ''; });
  }
})();
