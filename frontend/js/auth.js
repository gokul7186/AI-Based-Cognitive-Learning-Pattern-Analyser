// ====================================
// COGNILEARN AI - AUTHENTICATION JS
// Login & Signup Functionality
// ====================================

// API Base URL - Update with your backend URL
const API_BASE_URL = 'http://127.0.0.1:8000/api';

// ====================================
// SIGNUP FUNCTIONALITY
// ====================================

const signupForm = document.getElementById('signupForm');
if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fullname = document.getElementById('fullname').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const termsAccepted = document.getElementById('terms').checked;
        
        // Validation
        if (!validateSignup(fullname, email, password, confirmPassword, termsAccepted)) {
            return;
        }
        
        // Show loading state
        const submitBtn = signupForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Creating Account...</span>';
        submitBtn.disabled = true;
        
        try {
            // For demonstration, store user data in localStorage
            // In production, you would make an API call to Django backend
            const userData = {
                fullname,
                email,
                createdAt: new Date().toISOString()
            };
            
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Store user data
            localStorage.setItem('user', JSON.stringify(userData));
            localStorage.setItem('isLoggedIn', 'true');
            
            // Show success message
            showNotification('Account created successfully! Redirecting...', 'success');
            
            // Redirect to quiz page after 2 seconds
            setTimeout(() => {
                window.location.href = '/quiz';
            }, 2000);
            
        } catch (error) {
            console.error('Signup error:', error);
            showNotification('Failed to create account. Please try again.', 'error');
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        }
    });
}

// Signup Validation
function validateSignup(fullname, email, password, confirmPassword, termsAccepted) {
    // Name validation
    if (fullname.length < 2) {
        showNotification('Please enter your full name', 'error');
        return false;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address', 'error');
        return false;
    }
    
    // Password validation
    if (password.length < 6) {
        showNotification('Password must be at least 6 characters long', 'error');
        return false;
    }
    
    // Confirm password validation
    if (password !== confirmPassword) {
        showNotification('Passwords do not match', 'error');
        return false;
    }
    
    // Terms acceptance validation
    if (!termsAccepted) {
        showNotification('Please accept the terms and conditions', 'error');
        return false;
    }
    
    return true;
}

// ====================================
// LOGIN FUNCTIONALITY
// ====================================

const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('remember').checked;
        
        // Validation
        if (!validateLogin(email, password)) {
            return;
        }
        
        // Show loading state
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span>Signing In...</span>';
        submitBtn.disabled = true;
        
        try {
            // For demonstration, simulate login
            // In production, you would make an API call to Django backend
            
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Check if user exists (simple demo - in production, verify with backend)
            const storedUser = localStorage.getItem('user');
            
            let userData;
            if (storedUser) {
                userData = JSON.parse(storedUser);
            } else {
                // Create demo user if doesn't exist
                userData = {
                    fullname: email.split('@')[0],
                    email,
                    createdAt: new Date().toISOString()
                };
                localStorage.setItem('user', JSON.stringify(userData));
            }
            
            // Set login status
            localStorage.setItem('isLoggedIn', 'true');
            
            // Remember me functionality
            if (rememberMe) {
                localStorage.setItem('rememberMe', 'true');
                localStorage.setItem('rememberedEmail', email);
            } else {
                localStorage.removeItem('rememberMe');
                localStorage.removeItem('rememberedEmail');
            }
            
            // Show success message
            showNotification('Login successful! Redirecting...', 'success');
            
            // Redirect to quiz page after 2 seconds
            setTimeout(() => {
                window.location.href = '/quiz';
            }, 2000);
            
        } catch (error) {
            console.error('Login error:', error);
            showNotification('Login failed. Please check your credentials.', 'error');
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        }
    });
    
    // Pre-fill email if "Remember Me" was checked
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    const rememberMe = localStorage.getItem('rememberMe');
    if (rememberedEmail && rememberMe === 'true') {
        document.getElementById('email').value = rememberedEmail;
        document.getElementById('remember').checked = true;
    }
}

// Login Validation
function validateLogin(email, password) {
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address', 'error');
        return false;
    }
    
    // Password validation
    if (password.length < 1) {
        showNotification('Please enter your password', 'error');
        return false;
    }
    
    return true;
}

// ====================================
// SOCIAL AUTHENTICATION (DEMO)
// ====================================

function socialLogin(provider) {
    showNotification(`${provider} login coming soon!`, 'info');
    
    // In production, integrate with OAuth providers:
    // - Google OAuth 2.0
    // - GitHub OAuth
    // - Facebook Login
    // - etc.
}

// Attach social login to buttons
document.addEventListener('DOMContentLoaded', () => {
    const googleBtns = document.querySelectorAll('.social-btn[onclick*="Google"]');
    googleBtns.forEach(btn => {
        btn.addEventListener('click', () => socialLogin('Google'));
    });
    
    const githubBtns = document.querySelectorAll('.social-btn[onclick*="GitHub"]');
    githubBtns.forEach(btn => {
        btn.addEventListener('click', () => socialLogin('GitHub'));
    });
});

// ====================================
// FORGOT PASSWORD FUNCTIONALITY
// ====================================

function forgotPassword() {
    const email = document.getElementById('email')?.value.trim();
    
    if (!email) {
        showNotification('Please enter your email address first', 'error');
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }
    
    // In production, send password reset email via backend API
    showNotification(`Password reset link sent to ${email}`, 'success');
}

// ====================================
// LOGOUT FUNCTIONALITY
// ====================================

function logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('isLoggedIn');
    
    // Don't remove "Remember Me" data
    showNotification('Logged out successfully', 'success');
    
    setTimeout(() => {
        window.location.href = '/login';
    }, 1500);
}

// ====================================
// NOTIFICATION SYSTEM
// ====================================

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${getNotificationIcon(type)}</span>
            <span class="notification-message">${message}</span>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        z-index: 10000;
        animation: slideInRight 0.5s ease-out;
        max-width: 400px;
        border: 1px solid rgba(255, 255, 255, 0.2);
    `;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-in';
        setTimeout(() => notification.remove(), 500);
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };
    return icons[type] || icons.info;
}

function getNotificationColor(type) {
    const colors = {
        success: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
        error: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
        warning: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
        info: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
    };
    return colors[type] || colors.info;
}

// Add notification animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 0.75rem;
    }
    
    .notification-icon {
        font-size: 1.5rem;
        font-weight: bold;
    }
    
    .notification-message {
        font-size: 1rem;
        line-height: 1.5;
    }
`;
document.head.appendChild(style);

// ====================================
// AUTH CHECK FOR PROTECTED PAGES
// ====================================

function checkAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const currentPage = window.location.pathname;
    
    // Pages that require authentication
    const protectedPages = ['/dashboard', '/analytics'];
    
    if (protectedPages.includes(currentPage) && !isLoggedIn) {
        showNotification('Please login to access this page', 'warning');
        setTimeout(() => {
            window.location.href = '/login';
        }, 2000);
    }
}

// Run auth check on page load
document.addEventListener('DOMContentLoaded', checkAuth);

// ====================================
// USER INFO DISPLAY
// ====================================

function displayUserInfo() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const userNameElements = document.querySelectorAll('.user-name');
    
    userNameElements.forEach(element => {
        if (user.fullname) {
            element.textContent = user.fullname;
        }
    });
}

// Display user info on protected pages
document.addEventListener('DOMContentLoaded', displayUserInfo);

// ====================================
// PASSWORD STRENGTH INDICATOR
// ====================================

const passwordInput = document.getElementById('password');
if (passwordInput && window.location.pathname.includes('signup')) {
    passwordInput.addEventListener('input', (e) => {
        const password = e.target.value;
        const strength = calculatePasswordStrength(password);
        showPasswordStrength(strength);
    });
}

function calculatePasswordStrength(password) {
    let strength = 0;
    
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    return strength;
}

function showPasswordStrength(strength) {
    let existingIndicator = document.querySelector('.password-strength');
    
    if (!existingIndicator) {
        existingIndicator = document.createElement('div');
        existingIndicator.className = 'password-strength';
        passwordInput.parentElement.appendChild(existingIndicator);
    }
    
    const strengthLevels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const strengthColors = ['#ef4444', '#f59e0b', '#fbbf24', '#34d399', '#10b981'];
    
    existingIndicator.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
            <div style="flex: 1; height: 4px; background: rgba(255,255,255,0.1); border-radius: 2px; overflow: hidden;">
                <div style="width: ${strength * 20}%; height: 100%; background: ${strengthColors[strength - 1] || strengthColors[0]}; transition: all 0.3s;"></div>
            </div>
            <span style="color: ${strengthColors[strength - 1] || strengthColors[0]}; font-size: 0.85rem; font-weight: 600;">
                ${strengthLevels[strength - 1] || strengthLevels[0]}
            </span>
        </div>
    `;
}

// ====================================
// FORM ANIMATIONS
// ====================================

// Add focus animations to input fields
document.querySelectorAll('.input-field').forEach(input => {
    input.addEventListener('focus', function() {
        this.parentElement.style.transform = 'translateY(-2px)';
        this.parentElement.style.transition = 'transform 0.3s';
    });
    
    input.addEventListener('blur', function() {
        this.parentElement.style.transform = 'translateY(0)';
    });
});

// Button ripple effect
document.querySelectorAll('.btn-auth, .social-btn').forEach(button => {
    button.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        ripple.className = 'btn-glow';
        this.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    });
});

// ====================================
// CONSOLE WELCOME MESSAGE
// ====================================

console.log('%c🧠 CogniLearn AI ', 'background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; font-size: 20px; padding: 10px; border-radius: 8px;');
console.log('%cAI-Powered Cognitive Learning Pattern Analyzer', 'color: #10b981; font-size: 14px; padding: 5px;');
console.log('%cDeveloped for Innovation Hackathon 2024', 'color: #6ee7b7; font-size: 12px;');
