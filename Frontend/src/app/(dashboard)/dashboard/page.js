"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import './dashboard.css';

export default function DashboardPage({ username = "Bob" }) {
  const [activeTab, setActiveTab] = useState("mySchedules");
  const tabsRef = useRef(null);

  // Slider positioning
  useEffect(() => {
    const tabsContainer = tabsRef.current;
    const activeButton = tabsContainer.querySelector(".tab-button.active");
    const slider = tabsContainer.querySelector(".tab-slider");

    if (activeButton && slider) {
      slider.style.width = `${activeButton.offsetWidth}px`;
      slider.style.left = `${activeButton.offsetLeft}px`;
    }
  }, [activeTab]);

  const colors = ["#F87171", "#FBBF24", "#34D399", "#60A5FA", "#A78BFA", "#F472B6", "#F59E0B"];
  const colorIndex = username.charCodeAt(0) % colors.length;
  const pfpColor = colors[colorIndex];

  const tabs = [
    { key: "mySchedules", label: "My Schedules", icon: "/assets/book.svg" },
    { key: "friends", label: "Friends", icon: "/assets/sticker.svg" },
    { key: "settings", label: "Settings", icon: "/assets/settings.svg" },
  ];

  return (
    <main className="dashboard-container">
      {/* Blue Header */}
      <div className="blue-header"></div>

      <div className="dashboard-body">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-inner">
            <div className="profile-picture" style={{ backgroundColor: pfpColor }}>
              {username[0].toUpperCase()}
            </div>

            <div className="stats-box">
              <p>
                <span className="label">
                  <Image src="/assets/book.svg" alt="Schedules" width={20} height={20} />
                  Number of Schedules
                </span>
                <b>1</b>
              </p>
              <p>
                <span className="label">
                  <Image src="/assets/sticker.svg" alt="Friends" width={20} height={20} />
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
          <div className="tabs" ref={tabsRef}>
            {tabs.map(tab => (
              <button
                key={tab.key}
                className={`tab-button ${activeTab === tab.key ? "active" : ""}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <Image src={tab.icon} alt={tab.label} width={20} height={20} />
                {tab.label}
              </button>
            ))}

            <div className="tab-slider" />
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










