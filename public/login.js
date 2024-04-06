const form = document.getElementById('authForm');
const message = document.getElementById('message');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const isAdmin = document.getElementById('isAdmin').checked;

    try {
        const response = await fetch('/createUser', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password, isAdmin })
        });
        const data = await response.text();
        if (response.ok) {
            message.textContent = data;
            if (isAdmin) {
                window.location.href = '/admin/adminSide.html'; // Redirect to admin page
            } else {
                window.location.href = '/client/clientSide.html'; // Redirect to client page
            }
        } else {
            throw new Error(data);
        }
    } catch (error) {
        message.textContent = error.message;
    }
});