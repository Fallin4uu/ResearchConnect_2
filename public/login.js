document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('login-form');
  const statusEl = document.getElementById('login-status');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.textContent = 'Signing you in...';
    const fd = new FormData(form);
    const payload = {
      identifier: fd.get('identifier'),
      password: fd.get('password'),
    };
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        statusEl.textContent = data.message || (data.errors && data.errors[0]?.msg) || 'Login failed';
      } else {
        statusEl.textContent = 'Welcome back! Redirecting...';
        setTimeout(() => location.href = '/', 700);
      }
    } catch (err) {
      statusEl.textContent = 'Network error. Please try again.';
    }
  });
});
