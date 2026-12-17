// Keep help, form switching and password visibility available while Firebase loads.
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const helpDialog = document.getElementById('helpDialog');
const statusLine = document.getElementById('authStatus');
document.getElementById('helpBtn').onclick = () => helpDialog.showModal();

function switchForm(showSignup) {
    loginForm.hidden = showSignup;
    signupForm.hidden = !showSignup;
    const current = showSignup ? signupForm : loginForm;
    current.querySelector('input').focus();
}

document.getElementById('signupBtn').onclick = () => switchForm(true);
document.getElementById('loginBtn').onclick = () => switchForm(false);
document.querySelectorAll('.togglePassword').forEach(button => {
    button.onclick = () => {
        const input = button.previousElementSibling;
        const reveal = input.type === 'password';
        input.type = reveal ? 'text' : 'password';
        button.setAttribute('aria-pressed', String(reveal));
        button.setAttribute('aria-label', reveal ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน');
    };
});

function waiting(event) {
    event.preventDefault();
    statusLine.hidden = false;
    statusLine.textContent = 'กำลังเชื่อมต่อระบบสมาชิก…';
}
const googleButton = document.getElementById('googleLogin');
loginForm.addEventListener('submit', waiting);
signupForm.addEventListener('submit', waiting);
googleButton.addEventListener('click', waiting);

import('./login.js').then(() => {
    statusLine.hidden = true;
    loginForm.removeEventListener('submit', waiting);
    signupForm.removeEventListener('submit', waiting);
    googleButton.removeEventListener('click', waiting);
}).catch(() => {
    statusLine.hidden = false;
    statusLine.textContent = 'เชื่อมต่อระบบสมาชิกไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วโหลดหน้าเว็บใหม่';
    document.querySelectorAll('button[type="submit"], #googleLogin').forEach(button => button.disabled = true);
});
