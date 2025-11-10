'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import './login.css';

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

  // Fetch CSRF token on page load
  useEffect(() => {
    fetch('/api/auth/csrf')
      .then(res => res.json())
      .then(data => setCsrfToken(data.csrfToken))
      .catch(console.error);
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-csrf-token': csrfToken,
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (data.success) {
        router.push('/dashboard'); // redirect to dashboard
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred.');
    }
  }

  return (
    <>
      {/* --- HEADER --- */}
      <header className="navbar">
        <div className="logo">
          <img src="assets/logo.png" alt="Rate My Schedule Logo" id="header-logo" />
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
