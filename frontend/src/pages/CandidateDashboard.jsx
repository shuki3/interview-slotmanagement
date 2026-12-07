
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../api";

function CandidateDashboard() {
  const { user, logout } = useAuth();

  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadDashboard = async () => {
    try {
      setError("");

      const [slotsResponse, bookingsResponse] = await Promise.all([
        API.get("/slots/available"),
        API.get("/bookings/my-bookings")
      ]);

      setSlots(slotsResponse.data.slots);
      setBookings(bookingsResponse.data.bookings);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleBooking = async (slotId) => {
    try {
      setActionId(slotId);
      setError("");
      setSuccess("");

      const response = await API.post("/bookings", { slotId });

      setSuccess(response.data.message);
      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to book this slot."
      );
    } finally {
      setActionId("");
    }
  };

  const handleCancellation = async (bookingId) => {
    try {
      setActionId(bookingId);
      setError("");
      setSuccess("");

      const response = await API.patch(
        `/bookings/${bookingId}/cancel`
      );

      setSuccess(response.data.message);
      await loadDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to cancel booking."
      );
    } finally {
      setActionId("");
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC"
    });
  };

  const activeBooking = bookings.find(
    (booking) => booking.status === "ACTIVE"
  );

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Interview Slot Management</h1>
          <p>Candidate Dashboard</p>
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
            <h2>Your Interview Dashboard</h2>
            <p>Find and manage your interview appointments.</p>
          </div>

          <button className="refresh-button" onClick={loadDashboard}>
            Refresh
          </button>
        </div>

        {error && <div className="dashboard-error">{error}</div>}
        {success && <div className="dashboard-success">{success}</div>}

        <section className="dashboard-section">
          <h2>Available Interview Slots</h2>

          {activeBooking && (
            <p className="info-message">
              You already have an active booking. Cancel it before booking
              another interview slot.
            </p>
          )}

          {slots.length === 0 ? (
            <p className="empty-message">No available interview slots.</p>
          ) : (
            <div className="slot-grid">
              {slots.map((slot) => (
                <article className="dashboard-card" key={slot._id}>
                  <span className="status-badge available">
                    AVAILABLE
                  </span>

                  <h3>Interview Slot</h3>

                  <p>
                    <strong>Date:</strong> {formatDate(slot.date)}
                  </p>

                  <p>
                    <strong>Time:</strong> {slot.startTime} – {slot.endTime}
                  </p>

                  <p>
                    <strong>Recruiter:</strong>{" "}
                    {slot.createdBy?.name || "Recruiter"}
                  </p>

                  <button
                    className="primary-button"
                    disabled={Boolean(activeBooking) || actionId === slot._id}
                    onClick={() => handleBooking(slot._id)}
                  >
                    {actionId === slot._id ? "Booking..." : "Book Interview"}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-section">
          <h2>My Bookings</h2>

          {bookings.length === 0 ? (
            <p className="empty-message">You haven't booked any interviews yet.</p>
          ) : (
            <div className="booking-list">
              {bookings.map((booking) => (
                <article className="dashboard-card booking-card" key={booking._id}>
                  <div className="booking-card-heading">
                    <h3>Interview Appointment</h3>

                    <span
                      className={`status-badge ${booking.status.toLowerCase()}`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <p>
                    <strong>Date:</strong>{" "}
                    {formatDate(booking.interviewSlot.date)}
                  </p>

                  <p>
                    <strong>Time:</strong>{" "}
                    {booking.interviewSlot.startTime} –{" "}
                    {booking.interviewSlot.endTime}
                  </p>

                  {booking.status === "ACTIVE" && (
                    <button
                      className="cancel-button"
                      disabled={actionId === booking._id}
                      onClick={() => handleCancellation(booking._id)}
                    >
                      {actionId === booking._id
                        ? "Cancelling..."
                        : "Cancel Booking"}
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default CandidateDashboard;
