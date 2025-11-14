'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import './login.css';
import Image from "next/image";

// export const metadata = {
//   title: 'Login - Rate My Schedule',
//   description: 'Login page for Rate My Schedule.',
// };

export default function LoginPage() {
  const router = useRouter();

  const [csrfToken, setCsrfToken] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');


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

  // Fetch CSRF token on page load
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

  async function handleLogin(e) {
    e.preventDefault();
    console.log('Login form submission initiated...');
    
    if (!csrfToken) {
        console.error("❌ CSRF token is not available yet. Cannot submit.");
        alert("Cannot submit: Security token is missing. Please try again.");
        return;
    }
    
    const form = e.currentTarget;
    const formDataRaw = new FormData(form);

    const loginData = {};
    for (const [key, value] of formDataRaw.entries()) {
      loginData[key] = value;
    }

    const formData = {
        email: loginData.email,
        password: loginData.password,
    };

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRFToken': csrfToken 
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        console.log("Moving to dashboard");
        router.push('/dashboard'); // updated redirect
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown server error.' }));
        alert("Login failed: " + errorData.message);
        console.error("Server Error:", errorData);
      }
    } catch (error) {
      console.error(error);
      alert("An unexpected network error occurred during login. Check console for details.");
    }
}



  return (
    <>
      {/* --- HEADER --- */}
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
        <nav className="nav-menu" id="nav-menu">
          <ul>
            <li><a href="/">Home</a></li> 
          </ul>
        </nav>
        <div className="hamburger" id="hamburger">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </header>

      {/* --- LOGIN WRAPPER --- */}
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

            {/* --- REACT FORM --- */}
            <form className="login-form" onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="email">University Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="name@ucalgary.ca"
                  value={email}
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
                  placeholder="••••••••"
                  value={password}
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

      {/* --- VANILLA JAVASCRIPT --- */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
                const hamburger = document.getElementById("hamburger");
                const navMenu = document.getElementById("nav-menu");

                function closeMenu() {
                    if (hamburger) hamburger.classList.remove("active");
                    if (navMenu) navMenu.classList.remove("active");
                }

                if (hamburger && navMenu) {
                    hamburger.addEventListener("click", () => {
                      hamburger.classList.toggle("active");
                      navMenu.classList.toggle("active");
                    });

                    navMenu.querySelectorAll("a").forEach(link => {
                      link.addEventListener("click", closeMenu);
                    });

                    document.addEventListener("click", (e) => {
                        if (
                            !hamburger.contains(e.target) &&
                            !navMenu.contains(e.target) &&
                            navMenu.classList.contains("active")
                        ) {
                            closeMenu();
                        }
                    });
                }
            })();
          `,
        }}
      />
    </>
  );
}
