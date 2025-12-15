import { StorageManager } from './storage.js';

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const showRegisterLink = document.getElementById('showRegister');
    const showLoginLink = document.getElementById('showLogin');
    const loginBox = document.querySelector('.auth-box:first-child');
    const registerBox = document.getElementById('registerBox');

    // Toggle between login and register
    if (showRegisterLink) {
        showRegisterLink.addEventListener('click', function(e) {
            e.preventDefault();
            loginBox.style.display = 'none';
            registerBox.style.display = 'block';
        });
    }

    if (showLoginLink) {
        showLoginLink.addEventListener('click', function(e) {
            e.preventDefault();
            registerBox.style.display = 'none';
            loginBox.style.display = 'block';
        });
    }

    // Handle login
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            const users = StorageManager.getUsers();
            const user = users.find(u => u.email === email && u.password === password);
            
            if (user) {
                StorageManager.setCurrentUser(user);
                alert('Login berhasil!');
                window.location.href = 'dashboard.html';
            } else {
                alert('Email atau password salah!');
            }
        });
    }

    // Handle register
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('regName').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('regConfirmPassword').value;
            
            // Validation
            if (password !== confirmPassword) {
                alert('Password tidak cocok!');
                return;
            }
            
            if (password.length < 6) {
                alert('Password minimal 6 karakter!');
                return;
            }
            
            if (!email.includes('@kampus.ac.id')) {
                alert('Gunakan email kampus yang valid!');
                return;
            }
            
            const users = StorageManager.getUsers();
            
            // Check if email already exists
            if (users.find(u => u.email === email)) {
                alert('Email sudah terdaftar!');
                return;
            }
            
            // Create new user
            const newUser = {
                id: StorageManager.generateId(),
                name: name,
                email: email,
                password: password,
                role: 'user',
                reputation: 0,
                badges: [],
                createdAt: new Date().toISOString()
            };
            
            users.push(newUser);
            StorageManager.saveUsers(users);
            
            alert('Registrasi berhasil! Silakan login.');
            registerBox.style.display = 'none';
            loginBox.style.display = 'block';
        });
    }

    // Check if user is already logged in
    const currentUser = StorageManager.getCurrentUser();
    if (currentUser && window.location.pathname.includes('login.html')) {
        window.location.href = 'dashboard.html';
    }
});