"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { useRouter } from 'next/navigation';
import "./dashboard.css";
import Schedule from "@/components/dashboardSchedule";
import { addFriend, removeFriend, searchUsers, updatePassword, verifyCurrentPassword, deleteAccount, updateAccount } from "./actions"; // safe database functions that runs server side

export default function DashboardClient({ username, friends: initialFriends, schedules, userEmail, fullName }) { // this has a default username of Bob. When the user is actually logged in it should get its real user
  const [activeTab, setActiveTab] = useState("mySchedules");
  const [friends, setFriends] = useState(initialFriends); // current friends list
  const [searchTerm, setSearchTerm] = useState(""); // input value
  const [searchResults, setSearchResults] = useState([]); // live search results
  const [isSearching, setIsSearching] = useState(false); // optional loading state
  const tabsRef = useRef(null);

  // used for dropdown menu on my schedules tab
  const [sortOrder, setSortOrder] = useState("mostRecent"); // default

  // Setttings page variables:
  const [displayName, setDisplayName] = useState(username);
  const [email, setEmail] = useState(userEmail);  // load user email if you have it
  const [fullNameInput, setFullNameInput] = useState(fullName); // new Full Name state
  const [savingSettings, setSavingSettings] = useState(false);

  // Password change states
  const [currentPassword, setCurrentPassword] = useState(""); // current password input
  const [newPassword, setNewPassword] = useState(""); // new password input
  const [confirmPassword, setConfirmPassword] = useState(""); // confirm new password input
  const [savingPassword, setSavingPassword] = useState(false); // loading state for password update
  const [newPasswordErrors, setNewPasswordErrors] = useState([]); // an array of the current errors that apply to the password

  // used for signing the user out when deleting their account
  const router = useRouter();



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



  // Settings page functions:
  async function handleSaveAccountDetails() {
    // Custom email validation
    if (!email.includes("@") || !email.endsWith("@ucalgary.ca")) {
      alert("Please enter a valid UCalgary email (example: name@ucalgary.ca)");
      return; // stop saving if invalid
    }

    if (!fullNameInput.trim()) {
      alert("Full Name cannot be empty.");
      return;
    }

    if (!displayName.trim()) {
      alert("Username cannot be empty.");
      return;
    }

    setSavingSettings(true);

    try {
      const success = await updateAccount(userEmail, displayName, email, fullNameInput);

      if (!success) {
        alert("Something went wrong when changing your account details");
      } else {
        const NewData = { email};
        const response = await fetch('/api/refresh-cookie', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(NewData)
      });

        if (response.ok) {
            alert("Account details changed successfully.");
        } else {
          alert("Update Failed");
        }
        
        }
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleDeleteAccount() {
    if (!confirm("Are you sure you want to delete your account? This cannot be undone.")) return;

    const success = await deleteAccount(username);
    if (!success) {
      alert("There was an error deleting your account");
      return;
    }

    alert("Your account has been deleted. Logging you out...");

    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });

      if (res.ok) {
        router.push('/');
      } else {
        console.error("Failed to logout user after deleting account.");
        router.push('/'); // fallback redirect
      }
    } catch (err) {
      console.error("Logout request failed:", err);
      router.push('/'); // fallback redirect
    }

  }

  // rules for the password (same as login page)
  function validatePasswordRules(pwd) {
    const rules = [];

    if (pwd.length < 8)
      rules.push("At least 8 characters long.");
    if (!/[A-Z]/.test(pwd))
      rules.push("Must contain at least one uppercase letter.");
    if (!/[a-z]/.test(pwd))
      rules.push("Must contain at least one lowercase letter.");
    if (!/[0-9]/.test(pwd))
      rules.push("Must contain at least one number.");
    if (!/[!@#$%^&*(),.?\":{}|<>]/.test(pwd))
      rules.push("Must contain at least one special character.");

    return rules;
  }






  // Handle changing password
  async function handleChangePassword() {
    if (!currentPassword.trim()) {
      alert("Please enter your current password.");
      return;
    }


    // Step 1: Verify current password on backend
    const isValidOldPassword = await verifyCurrentPassword(username, currentPassword);
    if (!isValidOldPassword) {
      alert("Current password is incorrect.");
      return;
    }

    // Step 2: Check new password match
    if (newPassword !== confirmPassword) {
      alert("New passwords do not match.");
      return;
    }

    // Step 3: Validate strength rules
    const errors = validatePasswordRules(newPassword);
    if (errors.length > 0) {
      alert("Password must include:\n• " + errors.join("\n• "));
      return;
    }

    setSavingPassword(true);

    try {
      // Step 4: Update password on backend
      const updated = await updatePassword(username, newPassword);

      if (!updated) {
        alert("Something went wrong updating your password.");
        return;
      }

      alert("Password updated successfully!");

      // Reset state
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Password update failed:", err);
      alert("Error updating password.");
    } finally {
      setSavingPassword(false);
    }
  }





  return (
    <main className="dashboard-container">
      {/* Blue Header */}
      <div className="blue-header">
        <div className="header-greeting">
          <h1 className="greeting-text">Hello {fullName}</h1>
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
                    <b>{schedules.length}</b>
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
                  <select
                    className="sort-dropdown"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                  >
                    <option value="mostRecent">Sort by Most Recent</option>
                    <option value="oldest">Sort by Oldest</option>
                  </select>
                </div>

                <div className="schedule-list">
                  {schedules.length === 0 && <p>No schedules yet.</p>}
                  {(sortOrder === "mostRecent" ? [...schedules].reverse() : schedules).map((sched, idx) => (
                    <Schedule key={idx} schedule={sched} />
                  ))}
                </div>
              </div>
            )}

           {activeTab === "friends" && (
            <div className="friends-section">
              {/* Section Header */}
              <div className="section-header">
                <h2>Friends</h2>
              </div>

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
              <div className="settings-section">
                <div className="section-header">
                  <h2>Account Settings</h2>
                </div>

                <div className="settings-container">

                  {/* fullname */}
                  <div className="settings-item">
                    <label className="settings-label">Full Name</label>
                    <input
                      className="settings-input"
                      value={fullNameInput}
                      onChange={(e) => setFullNameInput(e.target.value)}
                    />
                  </div>

                  {/* username */}
                  <div className="settings-item">
                    <label className="settings-label">Username</label>
                    <input
                      className="settings-input"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                    />
                  </div>

                  {/* Email */}
                  <div className="settings-item">
                    <label className="settings-label">Email</label>
                    <input
                      type="email"
                      className="settings-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onInvalid={(e) => {
                        const value = e.target.value;
                        if (!value.includes("@") || !value.endsWith("@ucalgary.ca")) {
                          e.target.setCustomValidity("Please enter a valid UCalgary email (example: name@ucalgary.ca)");
                        } else {
                          e.target.setCustomValidity("");
                        }
                      }}
                      onInput={(e) => e.target.setCustomValidity("")} // reset message while typing
                      pattern=".+@ucalgary\.ca"
                      required
                    />
                  </div>

                  {/* Save Button */}
                  <button
                    className="settings-save-btn"
                    onClick={handleSaveAccountDetails}
                    disabled={savingSettings}
                  >
                    {savingSettings ? "Saving..." : "Save Changes"}
                  </button>

                  {/* Divider */}
                  <hr className="settings-divider" />


                  {/* Change Password Section */}
                  <div className="settings-subsection">
                    <h3>Change Password</h3>

                    {/* Current Password */}
                    <div className="settings-item">
                      <label className="settings-label">Current Password</label>
                      <input
                        type="password"
                        className="settings-input"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                      />
                    </div>

                    {/* New Password */}
                    <div className="settings-item password-group">
                      <label className="settings-label">New Password</label>
                      <div className="input-with-indicator">
                        <input
                          type="password"
                          className={`settings-input ${newPasswordErrors.length > 0 ? 'invalid' : newPassword ? 'valid' : ''}`}
                          value={newPassword}
                          onChange={(e) => {
                            setNewPassword(e.target.value);
                            const errors = validatePasswordRules(e.target.value);
                            setNewPasswordErrors(errors);
                          }}
                        />
                        {newPassword && (
                          <span className="indicator">
                            {newPasswordErrors.length > 0 ? '⚠' : '✔'}
                          </span>
                        )}
                      </div>
                      {/* Always render small element to reserve space */}
                      <small className="password-hint">
                        {newPasswordErrors[0] || '\u00A0'}
                      </small>
                    </div>


                    {/* Confirm Password */}
                    <div className="settings-item">
                      <label className="settings-label">Confirm New Password</label>
                      <input
                        type="password"
                        className="settings-input"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>

                    <button
                      className="settings-save-btn"
                      onClick={handleChangePassword}
                      disabled={savingPassword}
                    >
                      {savingPassword ? "Updating..." : "Update Password"}
                    </button>
                  </div>


                  {/* Divider */}
                  <hr className="settings-divider" />

                  {/* Danger Zone */}
                  <div className="danger-zone">
                    <h3>Delete Account</h3>
                    <p>This action is permanent and cannot be undone.</p>
                    <button className="delete-account-btn" onClick={handleDeleteAccount}>
                      Delete My Account
                    </button>
                  </div>

                </div>
              </div>
            )}

          </div>
        </section>
      </div>
    </main>
  );
}

