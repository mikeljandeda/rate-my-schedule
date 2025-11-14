// app/signup/page.js

'use client'; 

import React, { useEffect, useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';


// Import the CSS file (assumes signup.css is in the same directory or accessible)
import './signup.css'; 

export default function SignupPage() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // State variable for the CSRF token
  const [csrfToken, setCsrfToken] = useState(null); 
  
  // 💡 NEW STATE: State for the username input value
  const [username, setUsername] = useState('');
  
  // Refs to target the elements needed for the click-outside logic
  const navRef = useRef(null);
  const hamburgerRef = useRef(null);


  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  // check for cookie
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/verify', { credentials: 'include' });

        if (res.ok) {
          setAuthenticated(true); // JWT is valid
          


        } else {
          setAuthenticated(false);
        }

      } catch (err) {
        console.error(err);
        setAuthenticated(false);
        const path = window.location.pathname;

      } finally {
        setChecked(true);
      }
    }

    checkAuth();
  }, [router]);

  useEffect(() =>{
    if (authenticated){
      router.push('/dashboard')
    }

  }, [router, authenticated])

  // Memoized functions for navigation
  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  const handleHamburgerClick = (e) => {
    e.stopPropagation(); 
    setIsMenuOpen(prev => !prev); 
  };

  const handleNavLinkClick = () => {
    closeMenu();
  };


  // useEffect Hook for "click outside" logic
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if menu is open and click is outside both nav and hamburger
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

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isMenuOpen, closeMenu]);


  // 1. useEffect for CSRF Token Initialization (Runs once on mount)
// 1. Frontend fetches the token on load.
useEffect(() => {
  async function fetchToken() {
    try {
      const res = await fetch("/api/auth/csrf", {
        credentials: "include",
      });
      const data = await res.json();
      setCsrfToken(data.csrfToken);
      console.log("✅ CSRF token fetched successfully:", data.csrfToken);
    } catch (error) {
      console.error("❌ Failed to fetch CSRF token:", error);
    }
  }

  fetchToken();
}, []);
    
  // 💡 NEW HANDLER: Function to update username and prevent spaces
  const handleUsernameInputChange = (e) => {
    const inputValue = e.target.value;
    
    // Replace all whitespace characters (/\s/g) with an empty string ('')
    const noSpacesValue = inputValue.replace(/\s/g, '');
    
    setUsername(noSpacesValue);
  };


  // Handle form submission (prevents default HTML form submit)
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    console.log('Signup form submission initiated...');
    
    // Check if token is loaded
    if (!csrfToken) {
        console.error("❌ CSRF token is not available yet. Cannot submit.");
        alert("Cannot submit: Security token is missing. Please try again.");
        return;
    }
    
    const url = "/api/auth/signup";
    console.log("Using CSRF Token:", csrfToken); // Log the token from state

    const form = e.currentTarget;
    const formDataRaw = new FormData(form);

    // Convert FormData to a structured JavaScript object
    const signupData = {};
    for (const [key, value] of formDataRaw.entries()) {
      signupData[key] = value;
    }

    // Prepare final payload
    const formData = {
        fullname: signupData.fullname,
        email: signupData.email,
        password: signupData.password,
        // 💡 CHANGE: Use the controlled state variable for username
        username: username 
    };
    
    // Small validation check to ensure state reflects a valid username (no spaces)
    if (username.includes(' ') || username === '') {
        alert("Username cannot be empty or contain spaces.");
        return;
    }


    try {
        // Send data using Fetch API
        const response = await fetch(url, {
            method: 'POST',
            // ⭐ FIX 2: Add credentials: 'include' to ensure the 'csrftoken' cookie is sent
            credentials: 'include', 
            headers: {
                'Content-Type': 'application/json',
                // Use the state variable for the token
                'X-CSRFToken': csrfToken 
            },
            body: JSON.stringify(formData)
        });

        // Handle response
        if (response.ok) {
            const result = await response.json();
            alert("Sign-up Successful! " + result.message + " Redirecting to login page.");
            // Optionally redirect the user here
            const redirectionUrl = "/login"
            window.location.href = redirectionUrl;

        } else {
            const errorData = await response.json().catch(() => ({ message: 'Unknown server error.' }));
            alert("Sign-up failed: " + errorData.message);
            console.error("Server Error:", errorData);
        }
    } catch (error) {
        console.error('Network or Submission Error:', error);
        alert("An unexpected network error occurred during sign-up. Check console for details.");
    }
  };


  return (
    <>
      {/* --- HEADER (Navbar) --- */}
      <header className={`navbar`}>
        <div className={`logo`}>
          <Image 
            src="/assets/logo.png" 
            alt="Rate My Schedule Logo" 
            id="header-logo"
            width={120} 
            height={60}
          />
        </div>
        <nav 
          ref={navRef}
          className={`nav-menu ${isMenuOpen ? 'active' : ''}`} 
          id="nav-menu"
        >
          <ul>
            <li>
              <Link href="/" onClick={handleNavLinkClick}>Home</Link>
            </li>
          </ul>
        </nav>
        
        <div
          ref={hamburgerRef}
          className={`hamburger ${isMenuOpen ? 'active' : ''}`}
          id="hamburger"
          onClick={handleHamburgerClick}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>
      </header>
      {/* --- Two-Panel Signup Section --- */}
      <section className={`signup-wrapper`}>
        <div className={`left-panel`}>
          <div className={`left-content`}>
            <h1>Plan Smarter. Stress Less.</h1>
            <p>
              Join Rate My Schedule and build a semester backed by real student insights — and unlock your full scheduling potential.        
            </p>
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
                {/* 💡 CHANGES HERE: Use value and onChange to filter spaces */}
                <input 
                    type="text" 
                    id="username" 
                    name="username" 
                    placeholder="Your Mighty Username" 
                    required 
                    value={username} 
                    onChange={handleUsernameInputChange}
                    // Keep pattern for client-side validation as a fallback, 
                    // but the JS handler is the main guard.
                    pattern="\S*"
                />
              </div>


              <div className={`form-group`}>
                <label htmlFor="email">University Email</label>
                <input type="email" id="email" name="email" placeholder="name@ucalgary.ca" required />
              </div>

              <div className={`form-group`}>
                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" placeholder="••••••••" required />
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
    </>
  );
}