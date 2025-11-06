"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import "./Navbar.css"; // Import CSS

export default function Navbar() {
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
        <img src="/assets/logo.png" alt="Logo" />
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
          <img src="/assets/user.svg" alt="User" />
        </button>
        {dropdownOpen && (
          <div className="dropdown">
            <button onClick={() => alert("Sign out clicked!")}>Sign Out</button>
          </div>
        )}
      </div>
    </header>
  );
}

