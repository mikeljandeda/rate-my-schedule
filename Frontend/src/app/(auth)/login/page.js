'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from "next/image";
import './login.css';

export default function LoginPage() {
  const router = useRouter();

  const [csrfToken, setCsrfToken] = useState('');
  const [email, setEmail] = useState(''); // Default email
  const [password, setPassword] = useState(''); // Default password empty
  const [error, setError] = useState('');

  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  // Hamburger menu state
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navRef = useRef(null);
  const hamburgerRef = useRef(null);

  // Check for cookie / authentication
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/verify', { credentials: 'include' });
        if (res.ok) setAuthenticated(true);
        else setAuthenticated(false);
      } catch (err) {
        console.error(err);
        setAuthenticated(false);
      } finally {
        setChecked(true);
      }
    }
    checkAuth();
  }, [router]);

  useEffect(() => {
    if (authenticated) router.push('/dashboard');
  }, [router, authenticated]);

  // Hamburger / navigation handlers
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);
  const handleHamburgerClick = (e) => {
    e.stopPropagation();
    setIsMenuOpen(prev => !prev);
  };
  const handleNavLinkClick = () => closeMenu();

  // Click outside nav to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        isMenuOpen &&
        navRef.current && 
        !navRef.current.contains(event.target) &&
        hamburgerRef.current &&
        !hamburgerRef.current.contains(event.target)
      ) {
        closeMenu();
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [isMenuOpen, closeMenu]);

  // Fetch CSRF token
  useEffect(() => {
    async function fetchToken() {
      try {
        const res = await fetch("/api/auth/csrf", { credentials: "include" });
        const data = await res.json();
        setCsrfToken(data.csrfToken);
      } catch (error) {
        console.error("❌ Failed to fetch CSRF token:", error);
      }
    }
    fetchToken();
  }, []);

  // Handle login form submission
  async function handleLogin(e) {
    e.preventDefault();
    if (!csrfToken) {
      alert("Cannot submit: Security token is missing. Please try again.");
      return;
    }

    const formData = { email, password };

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        router.push('/dashboard');
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown server error.' }));
        alert("Login failed: " + errorData.message);
      }
    } catch (err) {
      console.error(err);
      alert("An unexpected network error occurred during login.");
    }
  }

  return (
    <div className="login-page">
      {/* --- HEADER (Navbar) --- */}
      <header className="navbar">
        <div className="logo">
          <Image
            src="/assets/logo.png"
            alt="Logo"
            width={120}
            height={60}
            className="header-logo"
          />
        </div>

        {/* --- NAV MENU --- */}
        <nav ref={navRef} className={`nav-menu ${isMenuOpen ? 'active' : ''}`} id="nav-menu">
          <ul>
            <li><a href="/" onClick={handleNavLinkClick}>Home</a></li>
          </ul>
        </nav>

        {/* --- HAMBURGER ICON --- */}
        <div ref={hamburgerRef} className={`hamburger ${isMenuOpen ? 'active' : ''}`} id="hamburger" onClick={handleHamburgerClick}>
          <span></span>
          <span></span>
          <span></span>
        </div>
      </header>

      {/* --- LOGIN FORM --- */}
      <section className="login-wrapper">
        <div className="left-panel">
          <div className="left-content">
            <h1>Welcome Back!</h1>
            <p>Plan smarter. Share impact. Shape better semesters.</p>
          </div>
        </div>

        <div className="right-panel">
          <div className="login-card">
            <h2>Sign In to Rate My Schedule</h2>
            <p className="subtitle">Continue where you left off.</p>

            <form className="login-form" onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="email">University Email</label>
                <input 
                  type="email" 
                  id="email" 
                  name="email" 
                  value={email} 
                  placeholder="name@ucalgary.ca" // default placeholder
                  onChange={e => setEmail(e.target.value)} 
                  required 
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input 
                  type="password" 
                  id="password" 
                  name="password" 
                  value={password} 
                  placeholder="••••••••" // default placeholder
                  onChange={e => setPassword(e.target.value)} 
                  required 
                />
              </div>

              <button type="submit" className="btn-primary">Log In</button>
              {error && <p className="error">{error}</p>}

              <p className="redirect">
                Don’t have an account? <a href="/signup">Sign up here</a>
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer>
        <p>© 2025 Rate My Schedule — University of Calgary SENG 513 Project</p>
      </footer>
    </div>
  );
}


