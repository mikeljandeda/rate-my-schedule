// app/(auth)/login/page.js (or similar path)

// 1. Define Metadata for the <head> tag content
import './login.css'
export const metadata = {
  title: 'Login - Rate My Schedule',
  description: 'Login page for Rate My Schedule.',
};

// 2. Import the CSS using the standard method (assumes login.css is imported in app/layout.js or app/globals.css)
// NOTE: If login.css is a global file, it should be imported in app/layout.js.
// We remove the direct import './login.css' as it's not needed here.

export default function LoginPage() {
  return (
    <> 
      {/* We removed <head> content. Title is handled by metadata, CSS/Fonts 
        should be imported in app/layout.js or public. 
      */}
      
      {/* --- HEADER --- */}
      <header className="navbar">
        <div className="logo">
          {/* Use standard <img> */}
          <img src="assets/logo.png" alt="Rate My Schedule Logo" id="header-logo" />
        </div>
        <nav className="nav-menu" id="nav-menu">
          <ul>
            {/* Standard <a> tag remains */}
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
            <p>
              Plan smarter. Share impact. Shape better semesters.
            </p>
          </div>
        </div>

        <div className="right-panel">
          <div className="login-card">
            <h2>Sign In to Rate My Schedule</h2>
            <p className="subtitle">Continue where you left off.</p>

            {/* Form uses standard action/method */}
            <form className="login-form" action="#" method="post">
              <div className="form-group">
                <label htmlFor="email">University Email</label>
                <input type="email" id="email" name="email" placeholder="name@ucalgary.ca" required />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input type="password" id="password" name="password" placeholder="••••••••" required />
              </div>

              <button type="submit" className="btn-primary">Log In</button>

              <p className="redirect">
                Don’t have an account? <a href="signup.html">Sign up here</a> 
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
      {/* We keep the script tag and wrap it in a function, then call it immediately. 
         This is the safest way to inject DOM manipulation logic without using 'use client'.
         The script itself should ideally be moved to an external file (e.g., /public/scripts/login.js)
         and linked via a standard <script src="..."> tag for cleaner code. 
      */}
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
                    // 1. Toggle menu when hamburger is clicked
                    hamburger.addEventListener("click", () => {
                      hamburger.classList.toggle("active");
                      navMenu.classList.toggle("active");
                    });

                    // 2. Close menu when a link inside the menu is clicked
                    navMenu.querySelectorAll("a").forEach(link => {
                      link.addEventListener("click", closeMenu);
                    });

                    // 3. Close menu when clicking outside the menu (the body/document)
                    document.addEventListener("click", (e) => {
                        // Check if the click target is NOT the hamburger, and NOT the nav menu, and NOT a child of the nav menu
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