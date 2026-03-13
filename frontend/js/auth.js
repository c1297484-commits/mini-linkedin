import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyACkicXzUrh1o4HgCb9mh6sqdGLAuhp8Zo",
  authDomain: "minilinkedin-91209.firebaseapp.com",
  projectId: "minilinkedin-91209",
  storageBucket: "minilinkedin-91209.firebasestorage.app",
  messagingSenderId: "130260269420",
  appId: "1:130260269420:web:4a0b6fb494b7ba68521b49",
  measurementId: "G-G4SE31Q0VT"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const FirebaseAuth = {
  currentUser: JSON.parse(localStorage.getItem('ai_linkedin_user')) || null,
  
  async register(email, password, name) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const fbUser = userCredential.user;
    const token = await fbUser.getIdToken();

    const res = await fetch('http://localhost:5000/users/create', {
      method: 'POST',
      headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ name, email, firebaseUID: fbUser.uid })
    });
    
    if(!res.ok) {
        const err = await res.json();
        throw new Error(err.message || 'Failed to sync user with database');
    }
    
    const dbUser = await res.json();
    this.currentUser = { ...dbUser, token };
    localStorage.setItem('ai_linkedin_user', JSON.stringify(this.currentUser));
    return this.currentUser;
  },

  async login(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const fbUser = userCredential.user;
      const token = await fbUser.getIdToken();
      
      // Fetch profile from backend
      const res = await fetch(`http://localhost:5000/users/${fbUser.uid}`, { 
          headers: {
              'Authorization': `Bearer ${token}`
          }
      });
      
      const allUsersRes = await fetch('http://localhost:5000/users', {
           headers: { 'Authorization': `Bearer ${token}` }
      });
      const users = await allUsersRes.json();
      const user = users.find(u => u.email === email);
      
      if(!user) throw new Error("User metadata not found in database");

      this.currentUser = { ...user, token };
      localStorage.setItem('ai_linkedin_user', JSON.stringify(this.currentUser));
      return this.currentUser;
    } catch (err) {
      console.error("Firebase Login Error Instance:", err);
      console.error("Firebase Error Code:", err.code);
      console.error("Firebase Error Message:", err.message);
      
      let customMsg = err.message;
      if (err.code === 'auth/invalid-credential') {
          customMsg = "Invalid credentials. Please check your email/password. If you just registered, ensure your Firebase project allows email/password sign-in.";
      }
      throw new Error(customMsg);
    }
  },
  
  async logout() {
    await signOut(auth);
    this.currentUser = null;
    localStorage.removeItem('ai_linkedin_user');
    window.location.href = 'index.html';
  }
};

window.Auth = FirebaseAuth; // Make it globally available

// Auth State observer to ensure token freshness
onAuthStateChanged(auth, async (user) => {
    if (user && FirebaseAuth.currentUser) {
        // Refresh token if needed
        const token = await user.getIdToken();
        FirebaseAuth.currentUser.token = token;
        localStorage.setItem('ai_linkedin_user', JSON.stringify(FirebaseAuth.currentUser));
    }
});

// UI Logic
document.addEventListener("DOMContentLoaded", () => {
    
  // Protection logic
  const isAuthPage = window.location.pathname.includes('login.html') || window.location.pathname.includes('register.html') || window.location.pathname.endsWith('/') || window.location.pathname.includes('index.html');
  
  if (!FirebaseAuth.currentUser && !isAuthPage) {
     window.location.href = 'login.html';
  }
  
  if (FirebaseAuth.currentUser && window.location.pathname.includes('index.html')) {
     window.location.href = 'feed.html';
  }

  // Bind Logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => FirebaseAuth.logout());
  }

  // Register Form
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value;
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      
      const btn = document.getElementById('register-btn');
      const loader = document.getElementById('register-loader');
      const errorDiv = document.getElementById('register-error');
      
      btn.disabled = true;
      loader.classList.remove('hidden');
      errorDiv.classList.add('hidden');

      try {
        await FirebaseAuth.register(email, password, name);
        window.location.href = 'feed.html';
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        loader.classList.add('hidden');
      }
    });
  }

  // Login Form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;
      
      const btn = document.getElementById('login-btn');
      const loader = document.getElementById('login-loader');
      const errorDiv = document.getElementById('login-error');
      
      btn.disabled = true;
      loader.classList.remove('hidden');
      errorDiv.classList.add('hidden');

      try {
        await FirebaseAuth.login(email, password);
        window.location.href = 'feed.html';
      } catch (err) {
        errorDiv.textContent = err.message;
        errorDiv.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        loader.classList.add('hidden');
      }
    });
  }

  // Update Nav Profile Image globally if requested
  const navImg = document.getElementById('nav-profile-img');
  if (navImg && FirebaseAuth.currentUser) {
       navImg.src = FirebaseAuth.currentUser.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(FirebaseAuth.currentUser.name)}`;
  }
});
