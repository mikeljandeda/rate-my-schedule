"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import "./dashboard.css";
import Schedule from "@/components/dashboardSchedule";
import { addFriend, removeFriend, searchUsers } from "./actions"; // safe database functions that runs server side

export default function DashboardClient({ username, friends: initialFriends, schedules }) { // this has a default username of Bob. When the user is actually logged in it should get its real user
  const [activeTab, setActiveTab] = useState("mySchedules");
  const [friends, setFriends] = useState(initialFriends); // current friends list
  const [searchTerm, setSearchTerm] = useState(""); // input value
  const [searchResults, setSearchResults] = useState([]); // live search results
  const [isSearching, setIsSearching] = useState(false); // optional loading state
  const tabsRef = useRef(null);

  // Slider positioning effect
  useEffect(() => {
    const tabsContainer = tabsRef.current;
    const activeButton = tabsContainer.querySelector(".tab-button.active");
    const slider = tabsContainer.querySelector(".tab-slider");

    if (activeButton && slider) {
      slider.style.width = `${activeButton.offsetWidth}px`;
      slider.style.left = `${activeButton.offsetLeft}px`;
    }
  }, [activeTab]);

  // Helper: get color based on first letter
  function getColorForName(name) {
    const colors = ["#F87171", "#FBBF24", "#34D399", "#60A5FA", "#A78BFA", "#F472B6", "#F59E0B"];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  }

  // Remove friend handler
  async function handleRemoveFriend(name) {
    const success = await removeFriend(username, name);
    if (success) setFriends(friends.filter(f => f !== name));
  }

  // Add friend handler
  async function handleAddFriend(name) {
    const success = await addFriend(username, name);
    if (success) {
      setFriends([...friends, name]);
      setSearchTerm("");
      setSearchResults([]);
    }
  }

  // Search input handler
  async function handleSearchChange(e) {
    const query = e.target.value;
    setSearchTerm(query);

    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchUsers(query); // server action
      // Filter out users already friends **and yourself**
      const filtered = results
        .map(r => r.user_name)
        .filter(name => name !== username && !friends.includes(name));
      setSearchResults(filtered);
    } finally {
      setIsSearching(false);
    }
  }


  const pfpColor = getColorForName(username);

  const tabs = [
    { key: "mySchedules", label: "My Schedules", icon: "/assets/book.svg" },
    { key: "friends", label: "Friends", icon: "/assets/sticker.svg" },
    { key: "settings", label: "Settings", icon: "/assets/settings.svg" },
  ];

  return (
    <main className="dashboard-container">
      {/* Blue Header */}
      <div className="blue-header">
        <div className="header-greeting">
          <h1 className="greeting-text">Hello {username}</h1>
          <div className="wave-wrapper">
            <Image
              src="/assets/wave.svg"
              alt="Waving hand"
              width={34}
              height={34}
              className="wave-icon"
            />
          </div>
        </div>
      </div>

      <div className="dashboard-body">
        {/* Sidebar */}
        <div className="sidebar-container">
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
                    <b>{friends.length}</b>
                  </p>
                </div>
              </div>
            </aside>
        </div>

        {/* Main Content */}
        <section className="main-content">
          {/* Tabs */}
          <div className="tabs" ref={tabsRef}>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={`tab-button ${activeTab === tab.key ? "active" : ""}`}
                onClick={() => setActiveTab(tab.key)}
              >
                <div className="icon-wrapper">
                  <Image src={tab.icon} alt={tab.label} width={20} height={20} />
                </div>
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
                  <h2>Schedules</h2>
                  <select className="sort-dropdown">
                    <option>Sort by Most Recent</option>
                  </select>
                </div>

                <div className="schedule-list">
                  {schedules.length === 0 && <p>No schedules yet.</p>}
                  {schedules.map((sched, idx) => (
                    <Schedule key={idx} schedule={sched} />
                  ))}
                </div>
              </div>
            )}

            {activeTab === "friends" && (
              <div className="friends-section">
                {/* Search + Add */}
                <div className="friends-header">

                  <div className="search-bar-wrapper">
                    <Image
                      src="/assets/search-svgrepo-com.svg"
                      alt="Search"
                      width={18}
                      height={18}
                      className="search-icon"
                    />

                    <input
                      type="text"
                      placeholder="Search for friends..."
                      className="friend-search"
                      value={searchTerm}
                      onChange={handleSearchChange}
                    />
                  </div>

                  {isSearching && <span className="search-loading">Searching...</span>}

                  {searchResults.length > 0 && (
                    <ul className="search-results-dropdown">
                      {searchResults.map((result, index) => (
                        <li key={index} className="search-result-item">
                          <span>{result}</span>
                          <button
                            className="add-friend-btn"
                            onClick={() => handleAddFriend(result)}
                          >
                            Add
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Divider wrapped for stable layout */}
                <div className="friends-divider-wrapper">
                  <hr className="friends-divider" />
                </div>

                {/* Friends List */}
                <div className="friends-list">
                  {friends.map((friend, index) => {
                    const color = getColorForName(friend);
                    return (
                      <div className="friend-card" key={index}>
                        <div className="friend-avatar" style={{ backgroundColor: color }}>
                          {friend[0].toUpperCase()}
                        </div>
                        <p className="friend-name" style={{ color }}>
                          {friend}
                        </p>
                        <button
                          className="remove-friend-btn"
                          onClick={() => handleRemoveFriend(friend)}
                        >
                          <Image
                            src="/assets/trash.svg"
                            alt="Remove Friend"
                            width={18}
                            height={18}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div>
                <div className="section-header">
                  <h2>Settings</h2>
                </div>
                <div className="schedule-grid-placeholder">[Settings Content Area]</div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
