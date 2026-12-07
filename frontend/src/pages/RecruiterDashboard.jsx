
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../api";

function RecruiterDashboard() {
  const { user, logout } = useAuth();

  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const loadDashboard = async () => {
    try {
      setError("");

      const [slotsResponse, bookingsResponse] = await Promise.all([
        API.get("/slots/my-slots"),
        API.get("/bookings/recruiter")
      ]);

      setSlots(slotsResponse.data.slots);
      setBookings(bookingsResponse.data.bookings);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load recruiter dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCreateSlot = async (e) => {
    e.preventDefault();

    try {
      setActionId("create");
      setError("");
      setSuccess("");

      const response = await API.post("/slots", {
        date,
        startTime,
        endTime
      });

      setSuccess(response.data.message);

      setDate("");
      setStartTime("");
      setEndTime("");

      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create interview slot."
      );
    } finally {
      setActionId("");
    }
  };

  const handleCancelSlot = async (slotId) => {
    try {
      setActionId(slotId);
      setError("");
      setSuccess("");

      const response = await API.patch(`/slots/${slotId}/cancel`);

      setSuccess(response.data.message);
      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to cancel interview slot."
      );
    } finally {
      setActionId("");
    }
  };

  const formatDate = (value) => {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC"
    });
  };

  const availableCount = slots.filter(
    (slot) => slot.status === "AVAILABLE"
  ).length;

  const bookedCount = slots.filter(
    (slot) => slot.status === "BOOKED"
  ).length;

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Interview Slot Management</h1>
          <p>Recruiter Dashboard</p>
        </div>

        <div className="header-user">
          <span>Welcome, {user?.name}</span>
          <button className="logout-button" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <div className="dashboard-heading">
          <div>
            <h2>Recruiter Overview</h2>
            <p>Manage your interview slots and candidate bookings.</p>
          </div>

          <button className="refresh-button" onClick={loadDashboard}>
            Refresh
          </button>
        </div>

        {error && <div className="dashboard-error">{error}</div>}
        {success && <div className="dashboard-success">{success}</div>}

        <section className="stats-grid">
          <div className="stat-card">
            <span>Total Slots</span>
            <h2>{slots.length}</h2>
          </div>

          <div className="stat-card">
            <span>Available Slots</span>
            <h2>{availableCount}</h2>
          </div>

          <div className="stat-card">
            <span>Booked Slots</span>
            <h2>{bookedCount}</h2>
          </div>

          <div className="stat-card">
            <span>Total Bookings</span>
            <h2>{bookings.length}</h2>
          </div>
        </section>

        <section className="dashboard-section">
          <h2>Create Interview Slot</h2>

          <form className="slot-form" onSubmit={handleCreateSlot}>
            <div className="form-field">
              <label>Interview Date</label>
              <input
                type="date"
                value={date}
                min={new Date().toLocaleDateString("en-CA")}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={actionId === "create"}
            >
              {actionId === "create" ? "Creating..." : "Create Slot"}
            </button>
          </form>
        </section>

        <section className="dashboard-section">
          <h2>My Interview Slots</h2>

          {slots.length === 0 ? (
            <p className="empty-message">You haven't created any slots yet.</p>
          ) : (
            <div className="slot-grid">
              {slots.map((slot) => (
                <article className="dashboard-card" key={slot._id}>
                  <span className={`status-badge ${slot.status.toLowerCase()}`}>
                    {slot.status}
                  </span>

                  <h3>Interview Slot</h3>

                  <p>
                    <strong>Date:</strong> {formatDate(slot.date)}
                  </p>

                  <p>
                    <strong>Time:</strong> {slot.startTime} – {slot.endTime}
                  </p>

                  {slot.status === "AVAILABLE" && (
                    <button
                      className="cancel-button"
                      disabled={actionId === slot._id}
                      onClick={() => handleCancelSlot(slot._id)}
                    >
                      {actionId === slot._id ? "Cancelling..." : "Cancel Slot"}
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <h2>Candidate Bookings</h2>

          {bookings.length === 0 ? (
            <p className="empty-message">No candidates have booked your slots yet.</p>
          ) : (
            <div className="booking-list">
              {bookings.map((booking) => (
                <article className="dashboard-card" key={booking._id}>
                  <div className="booking-card-heading">
                    <h3>{booking.candidate?.name || "Candidate"}</h3>

                    <span className={`status-badge ${booking.status.toLowerCase()}`}>
                      {booking.status}
                    </span>
                  </div>

                  <p>
                    <strong>Email:</strong>{" "}
                    {booking.candidate?.email || "Not available"}
                  </p>

                  <p>
                    <strong>Interview Date:</strong>{" "}
                    {formatDate(booking.interviewSlot.date)}
                  </p>

                  <p>
                    <strong>Interview Time:</strong>{" "}
                    {booking.interviewSlot.startTime} –{" "}
                    {booking.interviewSlot.endTime}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default RecruiterDashboard;
