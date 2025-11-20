"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from 'next/navigation';
import Image from "next/image";
import "./Navbar.css"; // Import CSS

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="navbar">
      {/* Left: Logo */}
      <div className="logo">
        <div className="logo-wrapper">
          <Image
            src="/assets/logo.png"
            alt="Logo"
            width={120}
            height={60}
            className="logo-img"
          />
        </div>
      </div>

      {/* Center: Links */}
      <nav className="nav-links">
        <Link href="/dashboard" className={pathname === "/dashboard" ? "active" : ""}>
          Dashboard
        </Link>
        <Link href="/create-schedule" className={pathname === "/create-schedule" ? "active" : ""}>
          Create Schedule
        </Link>
        <Link href="/roast-my-schedule" className={pathname === "/roast-my-schedule" ? "active" : ""}>
          Roast My Schedule
        </Link>
      </nav>

      {/* Right: User icon + dropdown */}
      <div className="user-menu" ref={dropdownRef}>
        <button className="user-icon" onClick={() => setDropdownOpen(!dropdownOpen)}>
          <div className="user-wrapper">
            <Image
              src="/assets/user.svg"
              alt="User"
              width={40}
              height={40}
              className="user-img"
            />
          </div>
        </button>
        {dropdownOpen && (
          <div className="dropdown">
            <button onClick={ async() => {

              try {
                const res = await fetch('/api/auth/logout', {
                  method: 'POST',
                });

                if (res.ok) {
                  // Optional: redirect to login page or homepage
                  alert("logout Succesful! Redirecting to Index page")
                  router.push('/');
                } else {
                  console.error('Logout failed');
                }
          } catch (err) {
            console.error('Error logging out:', err);
          }
          }}>Sign Out</button>
          </div>
        )}
      </div>
    </header>
  );
}


