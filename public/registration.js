document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('reg-form');
  const statusEl = document.getElementById('reg-status');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.textContent = 'Creating your account...';
    const fd = new FormData(form);
    if (fd.get('password') !== fd.get('password2')) {
      statusEl.textContent = 'Passwords do not match';
      return;
    }
    const payload = {
      type: fd.get('type'),
      email: fd.get('email'),
      firstname: fd.get('firstname'),
      lastname: fd.get('lastname'),
      username: fd.get('username'),
      password: fd.get('password'),
    };
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        statusEl.textContent = data.message || (data.errors && data.errors[0]?.msg) || 'Registration failed';
      } else {
        statusEl.textContent = 'Registration successful! Redirecting...';
        setTimeout(() => location.href = 'dashboard', 800);
      }
    } catch (err) {
      statusEl.textContent = 'Network error. Please try again.';
    }
  });
});
