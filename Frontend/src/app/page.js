"use client"; 

import React, { useEffect, useCallback, useRef, useState } from 'react';
import Link from 'next/link';
// Assuming your global CSS is imported here or in _app.js
import './index.css' 
import { useRouter } from 'next/navigation';

import Image from "next/image";

export default function LandingPage() {
  const router = useRouter();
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


  // Function to close the menu (used by nav links)
  const closeMenu = (e) => {
    // Only run if the document object exists (i.e., in the browser)
    if (typeof document !== 'undefined') {
        document.getElementById('nav-menu').classList.remove('active');
        document.getElementById('hamburger').classList.remove('active');
    }
  };

  // Function to toggle the menu (used by hamburger)
  const toggleMenu = (e) => {
    if (typeof document !== 'undefined') {
        document.getElementById('nav-menu').classList.toggle('active');
        document.getElementById('hamburger').classList.toggle('active');
    }
  };
    
  return (
    <div className="landing-page">
      <header className="navbar">
        <div className="logo">
          {/* Note: In a production app, replace raw <img> with Next's <Image> for optimization */}
          <Image
            src="/assets/logo.png"
            alt="Logo"
            width={120}
            height={60}
            className="header-logo"
          />
        </div>

        <nav className="nav-menu" id="nav-menu">
          <ul>
            {/* These are standard anchor tags for smooth scrolling (not Next.js routing) */}
            <li><a href="#home" onClick={closeMenu}>Home</a></li>
            <li><a href="#features" onClick={closeMenu}>Features</a></li>
            <li><a href="#why-us" onClick={closeMenu}>Why Us</a></li>
            <li><a href="#schedule" onClick={closeMenu}>Demo</a></li>
            <li><a href="#testimonials" onClick={closeMenu}>Testimonials</a></li> 
            
            {/* FIXED: Removed legacyBehavior and the unnecessary <a> wrapper */}
            <li className="nav-auth-mobile">
              <Link href="/signup" onClick={closeMenu}>Sign up</Link>
            </li>
            <li className="nav-auth-mobile">
              <Link href="/login" onClick={closeMenu}>Log in</Link>
            </li>
          </ul>
        </nav>

        <div className="navbar-auth-desktop">
          {/* FIXED: Removed legacyBehavior and the unnecessary <a> wrapper */}
          <Link href="/signup" className="nav-link-desktop">Sign up</Link>
          <Link href="/login" className="nav-link-desktop">Log in</Link>
        </div>
        
        <div 
          className="hamburger" 
          id="hamburger" 
          onClick={toggleMenu}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>
      </header>

      {/* --- Page Sections (Unchanged) --- */}
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="hero-content-sub">
            <h1>Plan better. Study smarter.</h1>
            <p>
              Design, compare, and refine your course schedule with real student ratings and smart analytics.
            </p>
          </div>
          <div className="hero-buttons">
          </div>
        </div>
        <div className="hero-image">
          <img src="assets/cta-image-1.png" alt="cta-image-1" />
        </div>
      </section>

      <section className="features" id="features">
        <div className="features-container">
          <div className="features-opening">
            <h2>Plan better. Study smarter.</h2>
            <p>
              Trusted by students everywhere, Rate MySchedule helps you find the perfect balance between challenge and comfort. Build smarter schedules, study with confidence, and take control of your semester.        
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <h3>🗓️ Schedule Builder</h3>
              <p>Build your semester your way. Our intuitive drag-and-drop builder lets you design the perfect timetable — no conflicts, no confusion, just clarity.</p>
            </div>
            <div className="feature-card">
              <h3>⭐ Ratings & Analytics</h3>
              <p>See your semester before it starts. Instantly view workload, difficulty, and balance insights powered by real student data — so you always know what to expect.</p>
            </div>
            <div className="feature-card">
              <h3>💬 Peer Insights</h3>
              <p>Learn from those who’ve been there. Read honest insights from fellow students to help you choose courses that fit your goals — and your life.</p>
            </div>
            <div className="feature-card">
              <h3>🧠 Verified Data</h3>
              <p>Every rating, every review — real students only. Verified contributions mean you can trust the feedback and focus on what really matters: your success.</p>
            </div>
          </div>
          
          <div className="feature-spotlight-promo">
              <div className="promo-text">
                  <span className="promo-tag">Featured Success Story</span>
                  <h2>"Five courses. A full-time job. A 4.0 GPA. With Rate MySchedule, balance isn’t just possible — it’s real."</h2>
                  <p>
                      — <strong>Alia K.</strong>, <em>4th Year Engineering Student</em>
                  </p>
                  </div>
              <div className="promo-image">
                  <img src="assets/person1-success.png" alt="Successful student" />
              </div>
          </div>
        </div>
      </section>

      <section className="why-us" id="why-us">
        <h2>Your Academic Advantage 🚀</h2>
        <p className="subtitle">
          Stop stressing about registration. Rate MySchedule transforms uncertainty into data-driven confidence, giving you the power to plan smarter, stay balanced, and own your semester before it even begins.    
        </p>

        <div className="why-grid">
            <div className="why-card">
                <h3>📉 Avoid Burnout: Is My Schedule Too Hard?</h3>
                <p>Tough semester ahead? Our Predictive Workload Score uses real student data to reveal how demanding your schedule really is—so you can stay challenged without burning out.</p>
            </div>
            <div className="why-card">
                <h3>💡 Choose Wisely: Which Elective is Worth It?</h3>
                <p>No more guessing games. With Verified Student Reviews and instructor insights from real classmates, you’ll know exactly which electives are worth your time (and which to skip).</p>
            </div>
            <div className="why-card">
                <h3>⏰ Save Time: Eliminate Awkward Gaps!</h3>
                <p>Life happens between classes. Our Smart Builder helps you optimize your timetable, reduce long wait times, and design a schedule that fits your lifestyle—not the other way around.</p>
            </div>
        </div>
      </section>
      
      <section className="schedule-demo" id="schedule">
        <h2>Preview the Power of Smart Scheduling</h2>
        <p className="subtitle">See how you’ll browse real schedules, honest reviews, and student comments — all designed to make registration stress-free.</p>

        <div className="schedule-container">
            <div className="schedule-grid">
            <div className="schedule-header">Mon</div>
            <div className="schedule-header">Tue</div>
            <div className="schedule-header">Wed</div>
            <div className="schedule-header">Thu</div>
            <div className="schedule-header">Fri</div>

            <div className="schedule-block" style={{gridColumn: 1, gridRow: 2}}>CPSC 231<br /><span>9:00–9.50</span></div>
            <div className="schedule-block" style={{gridColumn: 3, gridRow: 2}}>CPSC 231<br /><span>9:00–9.50</span></div>
            <div className="schedule-block" style={{gridColumn: 5, gridRow: 2}}>CPSC 231<br /><span>9:00–9.50</span></div>
            <div className="schedule-block" style={{gridColumn: 2, gridRow: 3}}>PHIL 279<br /><span>10.00–10.50</span></div>
            <div className="schedule-block" style={{gridColumn: 4, gridRow: 3}}>PHIL 279<br /><span>10.00–10.50</span></div>

            <div className="schedule-block" style={{gridColumn: 1, gridRow: 3}}>SENG 300<br /><span>10:00–10:50</span></div>
            <div className="schedule-block" style={{gridColumn: 3, gridRow: 3}}>SENG 300<br /><span>10:00–10:50</span></div>
            <div className="schedule-block" style={{gridColumn: 5, gridRow: 3}}>SENG 300<br /><span>10:00–10:50</span></div>

            <div className="schedule-block" style={{gridColumn: 1, gridRow: 4}}>STAT 213<br /><span>11:00–11.50</span></div>
            <div className="schedule-block" style={{gridColumn: 3, gridRow: 4}}>STAT 213<br /><span>11:00–11.50</span></div>
            <div className="schedule-block" style={{gridColumn: 5, gridRow: 4}}>STAT 213<br /><span>11:00–11.50</span></div>

            <div className="schedule-block" style={{gridColumn: 2, gridRow: 2}}>MATH 211<br /><span>9.00–9.50</span></div>
            <div className="schedule-block" style={{gridColumn: 4, gridRow: 2}}>MATH 211<br /><span>9.00–9.50</span></div>

            <div className="schedule-block" style={{gridColumn: 3, gridRow: 3}}>SENG 300<br /><span>10:00–10:50</span></div>
            <div style={{gridColumn: 3, gridRow: 13}}><br /><span></span></div>
            <div style={{gridColumn: 3, gridRow: 15}}><br /><span></span></div>
            </div>

            <div className="schedule-actions">
            </div>

            <div className="ratings-panel">
            <div className="ratings-summary">
                <div className="rating-box">
                <h3>⭐ Overall Rating</h3>
                <p className="rating-value">4.6 / 5</p>
                </div>
                <div className="rating-box">
                <h3>📈 Difficulty</h3>
                <p className="rating-value difficulty">Moderate (3.2 / 5)</p>
                </div>
                <div className="rating-box">
                <h3>🧠 Workload</h3>
                <p className="rating-value workload">High (4.0 / 5)</p>
                </div>
            </div>

            <div className="reviews">
                <h3>💬 Student Feedback</h3>
                <div className="review-card">
                <p>“Solid schedule! SENG 300 and MATH 211 pair well — just manage your assignments carefully.”</p>
                <span>— Alex K. (3rd Year Computer Science)</span>
                </div>
                <div className="review-card">
                <p>“Afternoons are chill, but the workload spikes around midterms. Overall very manageable.”</p>
                <span>— Priya S. (2nd Year Mathematics )</span>
                </div>
                <div className="review-card">
                <p>“Would recommend replacing PHIL 279 if you prefer fewer workload. Otherwise, great balance.”</p>
                <span>— Daniel T. (4th Year Software Engineering)</span>
                </div>
            </div>
            </div>
        </div>
      </section>
        
      <section className="testimonials" id="testimonials">
        <h2>Hear From Students Like You</h2>
        <p className="subtitle">
          Join thousands who've built their best academic years with data, not guesswork.
        </p>

        <div className="testimonial-grid">
          <div className="testimonial-card">
            <p className="quote">“Rate My Schedule is a game-changer. I cut my weekly study time by 5 hours just by optimizing my course load based on their workload scores. The data is unbelievably accurate.”</p>
            <p className="cite">— Chloe V. (3rd Year Arts)</p>
          </div>
          <div className="testimonial-card">
            <p className="quote">“Registration used to be a nightmare of conflicting times and difficult choices. Now, I design a balanced schedule in 15 minutes, knowing exactly what to expect. My best semester yet!”</p>
            <p className="cite">— Marcus D. (2nd Year Business)</p>
          </div>
          <div className="testimonial-card">
            <p className="quote">“The Peer Insights feature saved me from a notorious 'GPA killer' elective. I switched to a better-rated course and actually enjoyed it. Truly built for students, by students.”</p>
            <p className="cite">— Sam T. (4th Year Science)</p>
          </div>
        </div>
      </section>

      <section className="cta-final" id="cta-final">
        <div className="cta-content">
          <h2>Stop Guessing. Start Planning.</h2>
          <p className="subtitle">
            Your perfect semester is just a click away. Get started today and build the best schedule of your academic career.
          </p>
          {/* 💥 FIX APPLIED: Removed legacyBehavior prop. 
             The styling class is applied directly to the <Link> component. */}
          <Link href="/signup" className="btn-primary btn-cta-large">
            Get Started Now — It's Free!
          </Link>
        </div>
      </section>

      <footer>
        <p>© 2025 Rate My Schedule — University of Calgary SENG 513 Project</p>
      </footer>
    </div>
  );
}