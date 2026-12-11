import React, { useEffect, useState } from "react";
import { ArrowLeft, Trash2, Search, Filter, Building2, ShieldAlert, Sparkles, LockKeyhole, LogOut } from "lucide-react";
import { ADMIN_EMAIL, getBookings, cancelBooking, observeAdminAuth, signInAdmin, signOutAdmin } from "./firebase";
import AccommodationsManager from "./AccommodationsManager";

export default function AdminDashboard({ onBack }) {
  const [adminUser, setAdminUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [loginEmail, setLoginEmail] = useState(ADMIN_EMAIL);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [bookings, setBookings] = useState([]);
  const [filteredBookings, setFilteredBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [propertyFilter, setPropertyFilter] = useState("all");
  const [roomFilter, setRoomFilter] = useState("all");
  const [cancellingId, setCancellingId] = useState(null);
  const [cancellingLoading, setCancellingLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => observeAdminAuth((user) => {
    setAdminUser(user);
    setAuthChecked(true);
  }), []);

  const handleAdminLogin = async (event) => {
    event.preventDefault();
    setLoginLoading(true);
    setLoginError("");
    try {
      await signInAdmin(loginEmail, loginPassword);
      setLoginPassword("");
    } catch (error) {
      console.error("Admin sign-in failed:", error);
      setLoginError("Sign-in failed. Check the email and password, and confirm the account is enabled in Firebase Authentication.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      await signOutAdmin();
    } catch (error) {
      console.error("Admin sign-out failed:", error);
      setErrorMessage("Could not sign out. Please try again.");
    }
  };

  const handleAdminExit = async () => {
    try {
      await signOutAdmin();
      onBack();
    } catch (error) {
      console.error("Could not exit the admin dashboard:", error);
      setErrorMessage("Could not sign out. Please try again.");
    }
  };

  // Load Bookings
  const loadBookingsData = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const data = await getBookings();
      setBookings(data);
      setFilteredBookings(data);
    } catch (error) {
      console.error("Could not load reservation data:", error);
      setErrorMessage("Failed to load reservation data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!adminUser) return;
    loadBookingsData();
  }, [adminUser]);

  // Handle Search and Filters
  useEffect(() => {
    let result = [...bookings];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (b) =>
          b.name?.toLowerCase().includes(query) ||
          b.email?.toLowerCase().includes(query) ||
          b.phone?.toLowerCase().includes(query)
      );
    }

    if (propertyFilter !== "all") {
      result = result.filter((b) => b.property === propertyFilter);
    }

    if (roomFilter !== "all") {
      result = result.filter((b) => b.roomTitle === roomFilter);
    }

    setFilteredBookings(result);
  }, [searchQuery, propertyFilter, roomFilter, bookings]);

  if (!authChecked) {
    return (
      <div className="admin-login-container">
        <div className="admin-login-card"><div className="admin-spinner" /><p>Checking admin access…</p></div>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <div className="admin-login-container">
        <form className="admin-login-card" onSubmit={handleAdminLogin}>
          <div className="admin-login-icon"><LockKeyhole size={24} /></div>
          <h1>Admin sign in</h1>
          <p>Sign in with the authorized admin account to manage the dashboard.</p>
          <label htmlFor="admin-email">Username (email)</label>
          <input id="admin-email" type="email" autoComplete="username" value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} required />
          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" type="password" autoComplete="current-password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} required />
          {loginError && <div className="admin-error-banner" role="alert">{loginError}</div>}
          <button type="submit" className="admin-login-submit" disabled={loginLoading}>
            {loginLoading ? "Signing in…" : "Sign in"}
          </button>
          <button type="button" className="admin-back-btn" onClick={onBack}><ArrowLeft size={16} /> Back to website</button>
        </form>
        <style>{`
          .admin-login-container { min-height: 100vh; display: grid; place-items: center; padding: 24px; color: #f8fafc; background: #0f172a; font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; }
          .admin-login-card { display: grid; gap: 12px; width: min(100%, 420px); padding: 34px; background: #1e293b; border: 1px solid rgba(255,255,255,.1); border-radius: 20px; box-shadow: 0 24px 70px rgba(0,0,0,.35); }
          .admin-login-icon { width: 48px; height: 48px; display: grid; place-items: center; color: #d4af37; background: rgba(212,175,55,.12); border-radius: 14px; }
          .admin-login-card h1 { margin: 4px 0 0; font-size: 24px; }
          .admin-login-card p { margin: 0 0 10px; color: #94a3b8; line-height: 1.5; font-size: 14px; }
          .admin-login-card label { color: #cbd5e1; font-size: 13px; font-weight: 600; }
          .admin-login-card input { padding: 12px 14px; color: #f8fafc; background: #0f172a; border: 1px solid rgba(255,255,255,.15); border-radius: 10px; font: inherit; }
          .admin-login-submit { padding: 13px; color: #111827; background: #d4af37; border: 0; border-radius: 10px; font: inherit; font-weight: 700; cursor: pointer; }
          .admin-login-submit:disabled { opacity: .65; cursor: wait; }
          .admin-login-card .admin-back-btn { justify-content: center; }
          .admin-login-card .admin-error-banner { margin: 0; }
        `}</style>
      </div>
    );
  }

  // Handle Cancellation
  const handleCancelBooking = async (id, isLocal) => {
    setCancellingLoading(true);
    try {
      const res = await cancelBooking(id, isLocal);
      if (res.success) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
        setCancellingId(null);
      } else {
        setErrorMessage(res.error || "Failed to cancel booking.");
      }
    } catch {
      setErrorMessage("Error occurred during cancellation.");
    } finally {
      setCancellingLoading(false);
    }
  };

  // Calculations for Stats
  const totalBookings = bookings.length;
  const totalRevenue = bookings.reduce((sum, b) => sum + parseInt(b.estTotal || 0), 0);
  const totalRoomsBooked = bookings.reduce((sum, b) => sum + parseInt(b.rooms || 1), 0);

  // Dynamic Room Types list for dropdown filter
  const uniqueRooms = Array.from(new Set(bookings.map((b) => b.roomTitle)));

  return (
    <div className="admin-container">
      {/* Top Header */}
      <header className="admin-header">
        <button className="admin-back-btn" onClick={handleAdminExit}>
          <ArrowLeft size={16} />
          <span>Exit Dashboard</span>
        </button>
        <div className="admin-logo">
          <div className="admin-logo-icon">CGR</div>
          <div className="admin-logo-text">
            <h2>ADMIN CONSOLE</h2>
            <p>Chennai Grand Residency Group</p>
          </div>
        </div>
        <button className="admin-back-btn" onClick={handleAdminLogout}>
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </header>

      {/* Main Content Area */}
      <main className="admin-content">
        {/* Stats Row */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-card-overlay" />
            <div className="stat-icon">📅</div>
            <div className="stat-details">
              <h3>{totalBookings}</h3>
              <p>Active Bookings</p>
            </div>
          </div>
          <div className="stat-card gold-stat">
            <div className="stat-card-overlay" />
            <div className="stat-icon">💰</div>
            <div className="stat-details">
              <h3>₹{totalRevenue.toLocaleString("en-IN")}</h3>
              <p>Est. Total Revenue</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-card-overlay" />
            <div className="stat-icon">🔑</div>
            <div className="stat-details">
              <h3>{totalRoomsBooked}</h3>
              <p>Total Rooms Reserved</p>
            </div>
          </div>
        </section>

        <AccommodationsManager />

        {/* Filter Controls Bar */}
        <section className="controls-bar">
          <div className="search-box">
            <Search size={18} className="search-icon" />
            <input
              type="text"
              placeholder="Search by guest name, phone, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="filters-group">
            <div className="filter-select">
              <Building2 size={16} className="select-icon" />
              <select value={propertyFilter} onChange={(e) => setPropertyFilter(e.target.value)}>
                <option value="all">All Properties</option>
                <option value="Chennai Grand Residency">Hill View (Residency)</option>
                <option value="Roshan's Chennai Grand Residency – City View">City View (Roshan's)</option>
              </select>
            </div>
            <div className="filter-select">
              <Filter size={16} className="select-icon" />
              <select value={roomFilter} onChange={(e) => setRoomFilter(e.target.value)}>
                <option value="all">All Room Types</option>
                {uniqueRooms.map((room, idx) => (
                  <option key={idx} value={room}>
                    {room}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {errorMessage && <div className="admin-error-banner">{errorMessage}</div>}

        {/* Bookings Log Card */}
        <section className="table-card">
          <div className="table-card-header">
            <h4>Reservation Logs</h4>
            <span className="results-count">{filteredBookings.length} bookings found</span>
          </div>

          <div className="table-wrapper">
            {loading ? (
              <div className="loading-state">
                <div className="admin-spinner" />
                <p>Loading bookings...</p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="empty-state">
                <Sparkles size={40} className="empty-icon" />
                <p>No reservations found matching the filters.</p>
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Resort & Room</th>
                    <th>Dates & Duration</th>
                    <th>Rooms & Guests</th>
                    <th>Guest Details</th>
                    <th>Est. Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((b) => {
                    const isLocal = b.id?.startsWith("local_");
                    return (
                      <tr key={b.id}>
                        <td>
                          <div className="resort-cell">
                            <strong>{b.roomTitle}</strong>
                            <span>{b.property?.includes("City View") ? "🏙️ City View" : "🏔️ Hill View"}</span>
                          </div>
                        </td>
                        <td>
                          <div className="dates-cell">
                            <div className="dates-line">
                              <strong>
                                {new Date(b.checkin).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                })}
                              </strong>
                              <span> ➔ </span>
                              <strong>
                                {new Date(b.checkout).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                })}
                              </strong>
                            </div>
                            <span>
                              🌙 {Math.max(0, Math.floor((new Date(b.checkout) - new Date(b.checkin)) / (1000 * 60 * 60 * 24)))} night(s)
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="rooms-cell">
                            <strong>{b.rooms} Room{parseInt(b.rooms) !== 1 ? "s" : ""}</strong>
                            <span>👥 {b.adults} Adults · 👶 {b.children} Children</span>
                          </div>
                        </td>
                        <td>
                          <div className="guest-cell">
                            <strong>{b.name}</strong>
                            <span>📱 {b.phone}</span>
                            <span>📧 {b.email}</span>
                          </div>
                        </td>
                        <td>
                          <div className="total-cell">
                            <strong>₹{parseInt(b.estTotal || 0).toLocaleString("en-IN")}</strong>
                            {isLocal && <span className="local-tag">Local Only</span>}
                          </div>
                        </td>
                        <td>
                          <button
                            className="cancel-action-btn"
                            onClick={() => setCancellingId(b.id)}
                            title="Cancel Booking"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>

      {/* Confirmation Modal */}
      {cancellingId && (
        <div className="confirm-modal-overlay">
          <div className="confirm-modal">
            <ShieldAlert size={48} className="warn-icon" />
            <h3>Cancel Reservation?</h3>
            <p>
              Are you sure you want to cancel this booking? This action is permanent and will immediately release the room availability back into the inventory.
            </p>
            <div className="modal-actions">
              <button
                className="modal-cancel-btn"
                onClick={() => setCancellingId(null)}
                disabled={cancellingLoading}
              >
                No, Keep It
              </button>
              <button
                className="modal-confirm-btn"
                onClick={() => {
                  const b = bookings.find((bk) => bk.id === cancellingId);
                  handleCancelBooking(cancellingId, b?.id?.startsWith("local_"));
                }}
                disabled={cancellingLoading}
              >
                {cancellingLoading ? "Cancelling..." : "Yes, Cancel Booking"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Premium Dashboard Styling */}
      <style>{`
        .admin-container {
          background: #0f172a;
          color: #f8fafc;
          min-height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          padding-bottom: 60px;
        }

        /* Header */
        .admin-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(15, 23, 42, 0.85);
          backdrop-filter: blur(20px);
          padding: 20px 40px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .admin-back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 30px;
          color: #e2e8f0;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }

        .admin-back-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.25);
          transform: translateX(-3px);
        }

        .admin-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .admin-logo-icon {
          width: 44px;
          height: 44px;
          background: linear-gradient(135deg, #1e293b, #334155);
          border: 1px solid rgba(255,255,255,0.15);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          color: #d4af37;
          font-size: 16px;
        }

        .admin-logo-text h2 {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 2px;
          color: #ffffff;
        }

        .admin-logo-text p {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1.5px;
          color: #94a3b8;
        }

        /* Main Content Layout */
        .admin-content {
          max-width: 1400px;
          margin: 0 auto;
          padding: 40px;
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 24px;
          margin-bottom: 40px;
        }

        .stat-card {
          position: relative;
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 20px;
          padding: 28px;
          display: flex;
          align-items: center;
          gap: 20px;
          overflow: hidden;
        }

        .stat-card-overlay {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 0% 0%, rgba(255, 255, 255, 0.03) 0%, transparent 60%);
        }

        .stat-icon {
          font-size: 32px;
          width: 60px;
          height: 60px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-details h3 {
          font-size: 30px;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 4px;
        }

        .stat-details p {
          font-size: 13px;
          color: #94a3b8;
          font-weight: 500;
          letter-spacing: 0.5px;
        }

        .gold-stat {
          border-color: rgba(212, 175, 55, 0.25);
          background: linear-gradient(135deg, rgba(212, 175, 55, 0.06), rgba(30, 41, 59, 0.5));
        }

        .gold-stat .stat-icon {
          background: rgba(212, 175, 55, 0.08);
          border-color: rgba(212, 175, 55, 0.3);
        }

        .gold-stat .stat-details h3 {
          color: #f4d03f;
        }

        /* Controls Bar */
        .controls-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 24px;
          margin-bottom: 32px;
          flex-wrap: wrap;
        }

        .search-box {
          flex: 1;
          min-width: 320px;
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-box input {
          width: 100%;
          padding: 14px 20px 14px 48px;
          background: rgba(30, 41, 59, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 14px;
          color: #ffffff;
          font-size: 14px;
          font-family: inherit;
          transition: all 0.3s;
        }

        .search-box input:focus {
          outline: none;
          border-color: #38bdf8;
          background: rgba(30, 41, 59, 0.9);
          box-shadow: 0 0 0 4px rgba(56, 189, 248, 0.1);
        }

        .search-icon {
          position: absolute;
          left: 18px;
          color: #64748b;
          pointer-events: none;
        }

        .filters-group {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
        }

        .filter-select {
          position: relative;
          display: flex;
          align-items: center;
        }

        .filter-select select {
          padding: 14px 40px 14px 44px;
          background: rgba(30, 41, 59, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 14px;
          color: #ffffff;
          font-size: 14px;
          font-family: inherit;
          cursor: pointer;
          appearance: none;
          transition: all 0.3s;
        }

        .filter-select select:focus {
          outline: none;
          border-color: #38bdf8;
        }

        .select-icon {
          position: absolute;
          left: 16px;
          color: #64748b;
          pointer-events: none;
        }

        /* Error Banner */
        .admin-error-banner {
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.25);
          color: #f87171;
          padding: 16px 24px;
          border-radius: 12px;
          margin-bottom: 24px;
          font-size: 14px;
        }

        /* Table Card Container */
        .table-card {
          background: rgba(30, 41, 59, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.06);
          border-radius: 20px;
          overflow: hidden;
        }

        .table-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px 32px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
          background: rgba(30, 41, 59, 0.2);
        }

        .table-card-header h4 {
          font-size: 16px;
          font-weight: 700;
        }

        .results-count {
          font-size: 12px;
          font-weight: 600;
          color: #94a3b8;
          background: rgba(255, 255, 255, 0.05);
          padding: 6px 12px;
          border-radius: 30px;
        }

        .table-wrapper {
          overflow-x: auto;
          width: 100%;
        }

        /* Table UI */
        .admin-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .admin-table th {
          padding: 18px 32px;
          font-size: 11px;
          font-weight: 600;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 1px;
          background: rgba(15, 23, 42, 0.2);
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }

        .admin-table td {
          padding: 20px 32px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          vertical-align: middle;
          font-size: 14px;
        }

        .admin-table tr:hover td {
          background: rgba(255, 255, 255, 0.015);
        }

        .resort-cell strong {
          display: block;
          color: #ffffff;
          font-size: 15px;
        }

        .resort-cell span {
          display: block;
          font-size: 12px;
          color: #94a3b8;
          margin-top: 4px;
        }

        .dates-cell .dates-line {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
        }

        .dates-cell .dates-line strong {
          color: #ffffff;
        }

        .dates-cell .dates-line span {
          color: #64748b;
        }

        .dates-cell > span {
          display: block;
          font-size: 12px;
          color: #38bdf8;
          margin-top: 4px;
        }

        .rooms-cell strong {
          display: block;
          color: #ffffff;
        }

        .rooms-cell span {
          display: block;
          font-size: 12px;
          color: #94a3b8;
          margin-top: 4px;
        }

        .guest-cell strong {
          display: block;
          color: #ffffff;
        }

        .guest-cell span {
          display: block;
          font-size: 12px;
          color: #94a3b8;
          margin-top: 2px;
        }

        .total-cell strong {
          display: block;
          color: #ffffff;
          font-size: 16px;
        }

        .local-tag {
          display: inline-block;
          font-size: 9px;
          font-weight: 700;
          color: #10b981;
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.2);
          padding: 2px 6px;
          border-radius: 4px;
          margin-top: 4px;
        }

        .cancel-action-btn {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.15);
          color: #f87171;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s;
        }

        .cancel-action-btn:hover {
          background: #ef4444;
          color: white;
          border-color: #ef4444;
          box-shadow: 0 0 16px rgba(239, 68, 68, 0.3);
        }

        /* Loading, Empty states */
        .loading-state, .empty-state {
          padding: 80px 40px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
        }

        .admin-spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(255,255,255,0.08);
          border-top-color: #38bdf8;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .empty-icon {
          color: #475569;
          animation: floatAnimation 3s ease-in-out infinite;
        }

        @keyframes floatAnimation {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        .empty-state p {
          color: #64748b;
          font-size: 15px;
        }

        /* Cancel Confirm Modal */
        .confirm-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.8);
          backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
          animation: cvFadeIn 0.3s ease-out;
        }

        .confirm-modal {
          background: #1e293b;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 24px;
          padding: 40px;
          max-width: 460px;
          width: 100%;
          text-align: center;
          box-shadow: 0 30px 60px rgba(0,0,0,0.5);
          animation: cvSlideUp 0.4s cubic-bezier(0.165, 0.84, 0.44, 1);
        }

        .warn-icon {
          color: #f87171;
          margin-bottom: 20px;
          animation: pulse 1.5s infinite;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.08); }
        }

        .confirm-modal h3 {
          font-size: 22px;
          color: white;
          margin-bottom: 12px;
          font-weight: 700;
        }

        .confirm-modal p {
          font-size: 14px;
          color: #94a3b8;
          line-height: 1.6;
          margin-bottom: 32px;
        }

        .modal-actions {
          display: flex;
          gap: 16px;
        }

        .modal-actions button {
          flex: 1;
          padding: 14px 20px;
          border-radius: 12px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s;
          font-family: inherit;
        }

        .modal-cancel-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #e2e8f0;
        }

        .modal-cancel-btn:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .modal-confirm-btn {
          background: #ef4444;
          border: none;
          color: white;
        }

        .modal-confirm-btn:hover {
          background: #dc2626;
          box-shadow: 0 0 20px rgba(239, 68, 68, 0.4);
        }

        /* Responsiveness */
        @media (max-width: 768px) {
          .admin-header {
            padding: 16px 24px;
          }

          .admin-content {
            padding: 24px;
          }

          .controls-bar {
            flex-direction: column;
            align-items: stretch;
          }

          .filters-group {
            flex-direction: column;
          }

          .filter-select select {
            width: 100%;
          }

          .admin-table th,
          .admin-table td {
            padding: 16px;
          }
        }
      `}</style>
    </div>
  );
}
