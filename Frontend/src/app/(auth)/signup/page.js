// app/signup/page.js

'use client'; 

import React, { useEffect, useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import './signup.css'; 

export default function SignupPage() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [csrfToken, setCsrfToken] = useState(null); 
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navRef = useRef(null);
  const hamburgerRef = useRef(null);
  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState([]);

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

  // CSRF token fetch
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

  // Username input handler
  const handleUsernameInputChange = (e) => {
    const noSpacesValue = e.target.value.replace(/\s/g, '');
    setUsername(noSpacesValue);
  };

  // Track password changes for real-time validation
  const handlePasswordChange = (e) => {
    const pwd = e.target.value;
    setPassword(pwd);
    const violations = validatePasswordRules(pwd);
    setPasswordErrors(violations);
  };

  // Form submission
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!csrfToken) {
      alert("Cannot submit: Security token is missing. Please try again.");
      return;
    }

    if (username.includes(' ') || username === '') {
      alert("Username cannot be empty or contain spaces.");
      return;
    }

    const pwdViolations = validatePasswordRules(password);
    if (pwdViolations.length > 0) {
      alert("Password does not meet the following rules:\n- " + pwdViolations.join("\n- "));
      return;
    }

    const form = e.currentTarget;
    const formDataRaw = new FormData(form);
    const signupData = {};
    for (const [key, value] of formDataRaw.entries()) signupData[key] = value;

    const formData = {
      fullname: signupData.fullname,
      email: signupData.email,
      password: signupData.password,
      username: signupData.username
    };

    try {
      const response = await fetch("/api/auth/signup", {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const result = await response.json();
        alert("Sign-up Successful! " + result.message + " Redirecting to login page.");
        // window.location.href = "/login";
        router.push('/login')
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown server error.' }));
        alert("Sign-up failed: " + errorData.message);
      }
    } catch (error) {
      console.error(error);
      alert("An unexpected network error occurred during sign-up. Check console for details.");
    }
  };

  // Password rules
  function validatePasswordRules(pwd) {
    const rules = [];
    if (pwd.length < 8) rules.push("At least 8 characters long.");
    if (!/[A-Z]/.test(pwd)) rules.push("Must contain at least one uppercase letter.");
    if (!/[a-z]/.test(pwd)) rules.push("Must contain at least one lowercase letter.");
    if (!/[0-9]/.test(pwd)) rules.push("Must contain at least one number.");
    if (!/[!@#$%^&*(),.?\":{}|<>]/.test(pwd)) rules.push("Must contain at least one special character.");
    return rules;
  }

  return (
    <div className="signup-page">
      {/* --- HEADER (Navbar) --- */}
      <header className={`navbar`}>
        <div className={`logo`}>
          <Image src="/assets/logo.png" alt="Rate My Schedule Logo" id="header-logo" width={120} height={60} />
        </div>
        <nav ref={navRef} className={`nav-menu ${isMenuOpen ? 'active' : ''}`} id="nav-menu">
          <ul>
            <li><Link href="/" onClick={handleNavLinkClick}>Home</Link></li>
          </ul>
        </nav>
        <div ref={hamburgerRef} className={`hamburger ${isMenuOpen ? 'active' : ''}`} id="hamburger" onClick={handleHamburgerClick}>
          <span></span><span></span><span></span>
        </div>
      </header>

      {/* --- Two-Panel Signup Section --- */}
      <section className={`signup-wrapper`}>
        <div className={`left-panel`}>
          <div className={`left-content`}>
            <h1>Plan Smarter. Stress Less.</h1>
            <p>Join Rate My Schedule and build a semester backed by real student insights — and unlock your full scheduling potential.</p>
          </div>
        </div>

        {/* Right Panel (Signup Form) */}
        <div className={`right-panel`}>
          <div className={`signup-card`}>
            <h2>Join Rate My Schedule</h2>
            <p className={`subtitle`}>Smarter planning. Better balance. Real student insights.</p>

            <form className={`signup-form`} onSubmit={handleFormSubmit}>
              <div className={`form-group`}>
                <label htmlFor="fullname">Full Name</label>
                <input type="text" id="fullname" name="fullname" placeholder="Jane Doe" required />
              </div>

              <div className={`form-group`}>
                <label htmlFor="username">Username</label>
                <input type="text" id="username" name="username" placeholder="Your Mighty Username" required value={username} onChange={handleUsernameInputChange} pattern="\S*" />
              </div>

              <div className={`form-group`}>
                <label htmlFor="email">University Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="name@ucalgary.ca"
                  required
                  onInvalid={(e) => {
                    const value = e.target.value;
                    if (!value.includes("@") || !value.endsWith("@ucalgary.ca")) {
                      e.target.setCustomValidity("Please enter a valid UCalgary email (example: name@ucalgary.ca)");
                    } else {
                      e.target.setCustomValidity("");
                    }
                  }}
                  onInput={(e) => e.target.setCustomValidity("")} // clear message as user types
                  pattern=".+@ucalgary\.ca"
                />
              </div>

              {/* --- Password Field with Inline Indicator --- */}
              <div className="form-group password-group">
                <label htmlFor="password">Password</label>
                <div className="input-with-indicator">
                  <input 
                    type="password"
                    id="password"
                    name="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={handlePasswordChange}
                    required
                    className={passwordErrors.length > 0 ? 'invalid' : password ? 'valid' : ''}
                  />
                  {password && (
                    <span className="indicator">{passwordErrors.length > 0 ? '⚠' : '✔'}</span>
                  )}
                </div>
                  <small className="password-hint">
                    {passwordErrors[0] || '\u00A0'}
                    </small>
              </div>

              <button type="submit" className={`btn-primary`}>Create Account</button>

              <p className={`redirect`}>
                Already have an account? <Link href="/login">Log in here</Link>
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* --- Footer --- */}
      <footer>
        <p>© 2025 Rate My Schedule — University of Calgary SENG 513 Project</p>
      </footer>
    </div>
  );
}