// app/signup/page.js

'use client'; 

import React, { useEffect, useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Script from 'next/script'; // Used to place the title and external link imports

// Import the CSS file (assumes signup.css is in the same directory or accessible)
import './signup.css'; 


export default function SignupPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  // Refs to target the elements needed for the click-outside logic
  const navRef = useRef(null);
  const hamburgerRef = useRef(null);

  // Function to close the menu
  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  // Handle Hamburger Click
  const handleHamburgerClick = (e) => {
    e.stopPropagation(); // Stops click from immediately triggering the document listener
    setIsMenuOpen(prev => !prev); 
  };

  // Handle Nav Link Click (closes menu on navigation)
  const handleNavLinkClick = () => {
    closeMenu();
  };

  // useEffect Hook to handle the "click outside" logic (replaces vanilla JS)
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!isMenuOpen) return;
      const navMenuElement = navRef.current;
      const hamburgerElement = hamburgerRef.current;

      // Check if the click target is outside both the nav menu and the hamburger icon
      if (
        navMenuElement &&
        hamburgerElement &&
        !navMenuElement.contains(e.target) &&
        !hamburgerElement.contains(e.target)
      ) {
        closeMenu();
      }
    };

    document.addEventListener('click', handleOutsideClick);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
    };
  }, [isMenuOpen, closeMenu]);


  // Handle form submission (prevents default HTML form submit)
  const handleFormSubmit = (e) => {
    e.preventDefault();
    console.log('Signup form submitted!');
    // Add client-side validation or API call here
  };


  return (
    <>
      {/* 3. Head Content (Title and External CSS/Fonts): 
        Since we must be a single file with 'use client', 
        we use the HTML structure and <Script> to add these to the document head.
        NOTE: It's better to manage these in app/layout.js 
      */}
      <Script 
        id="page-head-content"
        strategy="beforeInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            document.title = 'Sign Up - Rate My Schedule';
            const link1 = document.createElement('link');
            link1.rel = 'stylesheet';
            link1.href = 'signup.css';
            document.head.appendChild(link1);

            const link2 = document.createElement('link');
            link2.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap';
            link2.rel = 'stylesheet';
            document.head.appendChild(link2);
          `
        }}
      />


      {/* --- HEADER (Navbar) --- */}
      <header className={`navbar`}>
        <div className={`logo`}>
          {/* Use Next/Image for optimized asset loading */}
          <Image 
            src="/assets/logo.png" 
            alt="Rate My Schedule Logo" 
            id="header-logo"
            width={120} // Placeholder size; adjust to actual logo size
            height={60}
          />
        </div>

        <nav 
          ref={navRef}
          // Use isMenuOpen state to conditionally apply the 'active' class
          className={`nav-menu ${isMenuOpen ? 'active' : ''}`} 
          id="nav-menu"
        >
          <ul>
            <li>
              {/* Use Link for Next.js internal navigation */}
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
        {/* Left Panel */}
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
                <label htmlFor="email">University Email</label>
                <input type="email" id="email" name="email" placeholder="name@ucalgary.ca" required />
              </div>

              <div className={`form-group`}>
                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" placeholder="••••••••" required />
              </div>

              <button type="submit" className={`btn-primary`}>Create Account</button>

              <p className={`redirect`}>
                {/* Use Link for Next.js internal navigation */}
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