//contact form
document.getElementById('contact-form').addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(data)
        });

        const result = await response.json();
        if (response.ok) {
            alert(result.message);
            event.target.reset();
        } else {
            alert('Error: ' + result.message);
        }
    } catch (error) {
        console.error('Network error:', error);
        alert('An unexpected error occurred.');
    }
});

// Search box: show only the research cards that contain the typed text
document.getElementById('research-search').addEventListener('input', (event) => {
    const text = event.target.value.trim().toLowerCase();
    document.querySelectorAll('.research-card').forEach((card) => {
        card.hidden = !card.textContent.toLowerCase().includes(text);
    });
});
document.getElementById('research-search').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') document.getElementById('featured').scrollIntoView();
});

// Show Logout instead of Login when somebody is logged in
fetch('/api/me').then((res) => res.json()).then(({ user }) => {
    if (!user) return;
    const link = document.getElementById('login-link');
    link.href = '/logout';
    link.textContent = `Logout (${user.username})`;
}).catch(console.error);
