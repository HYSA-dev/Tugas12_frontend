import { loginUser, registerUser, saveSession, getToken } from './api_service.js';

// Jika sudah login, langsung arahkan ke dashboard
if (getToken()) {
  window.location.href = 'index.html';
}

const alertEl = document.getElementById('auth-alert');
const btnSubmit = document.getElementById('btn-auth-submit');

const showAlert = (message, type = 'error') => {
  alertEl.textContent = message;
  alertEl.className = `alert show ${type === 'success' ? 'alert-success' : 'alert-error'}`;
};

// Cek apakah halaman login dibuka karena sesi 401 expired atau baru selesai register
const params = new URLSearchParams(window.location.search);
if (params.get('expired') === '1') {
  showAlert('Sesi login Anda telah habis. Silakan masuk kembali.', 'error');
} else if (params.get('registered') === '1') {
  showAlert('Registrasi berhasil! Silakan masuk dengan akun Anda.', 'success');
}

// Handler Login
const loginForm = document.getElementById('login-form');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Memproses Login...';
    alertEl.className = 'alert';

    const payload = {
      username: document.getElementById('username').value.trim(),
      password: document.getElementById('password').value
    };

    try {
      const res = await loginUser(payload);
      saveSession(res.access_token, res.user);
      showAlert(`Selamat datang, ${res.user.username}! Mengalihkan ke dashboard...`, 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 600);
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Masuk (Login)';
    }
  });
}

// Handler Register
const registerForm = document.getElementById('register-form');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Mendaftarkan Akun...';
    alertEl.className = 'alert';

    const payload = {
      username: document.getElementById('username').value.trim(),
      email: document.getElementById('email').value.trim(),
      password: document.getElementById('password').value,
      role: document.getElementById('role').value
    };

    try {
      await registerUser(payload);
      window.location.href = 'login.html?registered=1';
    } catch (err) {
      showAlert(err.message, 'error');
    } finally {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Daftar Sekarang (POST)';
    }
  });
}