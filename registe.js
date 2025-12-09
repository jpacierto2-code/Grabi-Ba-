/* register.js */
document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');

    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const username = document.getElementById('regUsername').value.trim();
        const password = document.getElementById('regPassword').value.trim();

        if(!username || !password){
            alert('Please enter both username and password.');
            return;
        }

        const success = APP.register(username, password);
        if(success){
            window.location.href = 'login.html';
        }
    });
});
