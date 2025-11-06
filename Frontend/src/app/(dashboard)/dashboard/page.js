"use client";
import { useState } from "react";
import './dashboard.css';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("mySchedules");

  return (
    <main className="dashboard-container">
      {/* Blue Header */}
      <div className="blue-header"></div>

      {/* Body */}
      <div className="dashboard-body">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-inner">
            <div className="profile-picture"></div>

            <div className="stats-box">
              <p>
                <span className="label">
                  <img src="/assets/book.svg" className="icon" alt="Schedules" />
                  Number of Schedules
                </span>
                <b>1</b>
              </p>
              <p>
                <span className="label">
                  <img src="/assets/sticker.svg" className="icon" alt="Friends" />
                  Number of Friends
                </span>
                <b>2</b>
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <section className="main-content">
          {/* Tabs */}
          <div className="tabs">
            <button
              className={`tab-button ${activeTab === "mySchedules" ? "active" : ""}`}
              onClick={() => setActiveTab("mySchedules")}
            >
              <img src="/assets/book.svg" alt="Calendar" className="icon" />
              My Schedules
            </button>
            <button
              className={`tab-button ${activeTab === "friends" ? "active" : ""}`}
              onClick={() => setActiveTab("friends")}
            >
              <img src="/assets/sticker.svg" alt="Friends" className="icon" />
              Friends
            </button>
            <button
              className={`tab-button ${activeTab === "settings" ? "active" : ""}`}
              onClick={() => setActiveTab("settings")}
            >
              <img src="/assets/settings.svg" alt="Settings" className="icon" />
              Settings
            </button>
          </div>

          {/* Tab Content */}
          <div className="schedule-section">
            {activeTab === "mySchedules" && (
              <div>
                <div className="section-header">
                  <h2>Fall 2025</h2>
                  <select className="sort-dropdown">
                    <option>Sort by Most Recent</option>
                  </select>
                </div>
                <div className="schedule-grid-placeholder">
                  [Schedule Grid Content Area]
                </div>
              </div>
            )}

            {activeTab === "friends" && (
              <div>
                <h2>Friends List</h2>
                <div className="schedule-grid-placeholder">
                  [Friends List Content Area]
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div>
                <h2>Settings</h2>
                <div className="schedule-grid-placeholder">
                  [Settings Content Area]
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}




