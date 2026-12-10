
"use client";

import { useEffect, useState } from "react";
import LoadingIndicator from "../LoadingIndicator";

function getCurrentMonth() {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
}

const initialScores = {
  outputQuality: "3",
  attendance: "3",
  teamwork: "3"
};

export default function ManagerDashboard({ user }) {

  const [month, setMonth] = useState(getCurrentMonth());

  const [employees, setEmployees] = useState([]);

  const [summary, setSummary] = useState({
    totalEmployees: 0,
    reviewedCount: 0,
    pendingCount: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Selected employee for review
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Review form values
  const [scores, setScores] = useState(initialScores);
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackType, setFeedbackType] = useState("");

  // Refresh employee list after submitting a review
  const [refreshKey, setRefreshKey] = useState(0);

  // Logout loading state
  const [loggingOut, setLoggingOut] = useState(false);

  // 1. Fetch employee records from backend
  useEffect(() => {

    let cancelled = false;

    async function fetchEmployees() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/manager/employees?month=${month}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load employees."
          );
        }

        if (!cancelled) {
          setEmployees(data.employees);

          setSummary({
            totalEmployees: data.totalEmployees,
            reviewedCount: data.reviewedCount,
            pendingCount: data.pendingCount
          });
        }

      } catch (error) {
        if (!cancelled) {
          setError(error.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchEmployees();

    return () => {
      cancelled = true;
    };

  }, [month, refreshKey]);

  // 2. Open review form for selected employee
  function openReviewForm(employee) {

    setSelectedEmployee(employee);

    setScores(initialScores);

    setComment("");

    setFeedbackMessage("");

    setFeedbackType("");

  }

  // 3. Update individual score fields
  function handleScoreChange(event) {

    const { name, value } = event.target;

    setScores((previousScores) => ({
      ...previousScores,
      [name]: value
    }));

  }

  // 4. Submit performance review to backend
  async function handleReviewSubmit(event) {

    event.preventDefault();

    if (!selectedEmployee) {
      return;
    }

    setSubmitting(true);

    setFeedbackMessage("");

    try {

      const response = await fetch("/api/manager/reviews", {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          employeeId: selectedEmployee.id,

          month: month,

          outputQuality: Number(scores.outputQuality),

          attendance: Number(scores.attendance),

          teamwork: Number(scores.teamwork),

          comment: comment
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save review."
        );
      }

      setFeedbackMessage(
        "Performance review submitted successfully!"
      );

      setFeedbackType("success");

      setSelectedEmployee(null);

      setComment("");

      setScores(initialScores);

      // Reload employee review statuses
      setRefreshKey((previous) => previous + 1);

    } catch (error) {

      setFeedbackMessage(error.message);

      setFeedbackType("error");

    } finally {

      setSubmitting(false);

    }

  }

  // 5. Logout manager
  async function handleLogout() {

    setLoggingOut(true);

    try {

      const response = await fetch("/api/logout", {
        method: "POST"
      });

      if (!response.ok) {
        throw new Error("Unable to log out. Please try again.");
      }

      // Clear the dashboard from browser history
      // and redirect to the login page
      window.location.replace("/");

    } catch (error) {

      console.error("Logout error:", error);

      alert(error.message || "Unable to log out. Please try again.");

      setLoggingOut(false);

    }

  }

  return (

    <main className="dashboard-container">

      {/* Dashboard Header */}
      <header className="dashboard-header">

        <div>
          <p className="dashboard-brand">
            CRYSTAL PEOPLE LITE
          </p>

          <h1>Manager Dashboard</h1>

          <p className="dashboard-welcome">
            Welcome back, {user.name}!
          </p>
        </div>

        <div className="dashboard-header-actions">

          <span className="role-label">
            MANAGER
          </span>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut
              ? <LoadingIndicator label="Logging out..." className="loading-indicator-compact" />
              : "Logout"}
          </button>

        </div>

      </header>

      {/* Month Selection */}
      <section className="month-section">

        <label htmlFor="review-month">
          Select Review Month
        </label>

        <input
          id="review-month"
          type="month"
          value={month}
          onChange={(event) => {
            setMonth(event.target.value);
            setSelectedEmployee(null);
            setFeedbackMessage("");
          }}
        />

      </section>

      {/* Summary Cards */}
      <section className="summary-grid">

        <div className="summary-card">
          <p>Total Employees</p>
          <h2>{summary.totalEmployees}</h2>
        </div>

        <div className="summary-card reviewed-card">
          <p>Reviewed</p>
          <h2>{summary.reviewedCount}</h2>
        </div>

        <div className="summary-card pending-card">
          <p>Pending</p>
          <h2>{summary.pendingCount}</h2>
        </div>

      </section>

      {/* Submission Message */}
      {feedbackMessage && (
        <div
          className={
            feedbackType === "success"
              ? "review-success"
              : "review-error"
          }
          role="status"
        >
          {feedbackMessage}
        </div>
      )}

      {/* Review Form */}
      {selectedEmployee && (

        <section className="review-form-card">

          <div className="review-form-heading">

            <div>
              <h2>Monthly Performance Review</h2>

              <p>
                Employee: {selectedEmployee.full_name}
                {" "}({selectedEmployee.employee_code})
              </p>

              <p>
                Review Month: {month}
              </p>
            </div>

            <button
              type="button"
              className="cancel-button"
              onClick={() => setSelectedEmployee(null)}
              disabled={submitting}
            >
              Cancel
            </button>

          </div>

          <form onSubmit={handleReviewSubmit}>

            {/* Output Quality */}
            <div className="review-field">

              <label htmlFor="outputQuality">
                Output Quality (1–5)
              </label>

              <select
                id="outputQuality"
                name="outputQuality"
                value={scores.outputQuality}
                onChange={handleScoreChange}
                required
              >
                {[1, 2, 3, 4, 5].map((score) => (
                  <option key={score} value={score}>
                    {score}
                  </option>
                ))}
              </select>

            </div>

            {/* Attendance */}
            <div className="review-field">

              <label htmlFor="attendance">
                Attendance (1–5)
              </label>

              <select
                id="attendance"
                name="attendance"
                value={scores.attendance}
                onChange={handleScoreChange}
                required
              >
                {[1, 2, 3, 4, 5].map((score) => (
                  <option key={score} value={score}>
                    {score}
                  </option>
                ))}
              </select>

            </div>

            {/* Teamwork */}
            <div className="review-field">

              <label htmlFor="teamwork">
                Teamwork (1–5)
              </label>

              <select
                id="teamwork"
                name="teamwork"
                value={scores.teamwork}
                onChange={handleScoreChange}
                required
              >
                {[1, 2, 3, 4, 5].map((score) => (
                  <option key={score} value={score}>
                    {score}
                  </option>
                ))}
              </select>

            </div>

            {/* Manager Comment */}
            <div className="review-field">

              <label htmlFor="comment">
                Manager Feedback
              </label>

              <textarea
                id="comment"
                value={comment}
                onChange={(event) =>
                  setComment(event.target.value)
                }
                placeholder="Write performance feedback..."
                maxLength={1000}
                rows={5}
                required
              />

              <small>
                {comment.length}/1000 characters
              </small>

            </div>

            <button
              type="submit"
              className="submit-review-button"
              disabled={submitting}
            >
              {submitting
                ? <LoadingIndicator label="Submitting..." className="loading-indicator-compact" />
                : "Submit Performance Review"}
            </button>

          </form>

        </section>

      )}

      {/* Employee Directory */}
      <section className="employee-section">

        <div className="section-heading">

          <div>
            <h2>Employee Directory</h2>

            <p>
              Manage monthly performance reviews
            </p>
          </div>

          <span>
            {employees.length} Employees
          </span>

        </div>

        {loading && (
          <LoadingIndicator
            label="Loading employee records..."
            className="loading-indicator-block loading-message"
          />
        )}

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        {!loading && !error && (

          <div className="employee-table-wrapper">

            <table className="employee-table">

              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Employee Name</th>
                  <th>Email</th>
                  <th>Review Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {employees.map((employee) => (

                  <tr key={employee.id}>

                    <td>{employee.employee_code}</td>

                    <td>{employee.full_name}</td>

                    <td>{employee.email}</td>

                    <td>

                      <span className={
                        employee.reviewed
                          ? "status-reviewed"
                          : "status-pending"
                      }>
                        {employee.reviewed
                          ? "Reviewed"
                          : "Pending"}
                      </span>

                    </td>

                    <td>

                      {employee.reviewed ? (

                        <span className="already-reviewed">
                          Completed
                        </span>

                      ) : (

                        <button
                          type="button"
                          className="review-button"
                          onClick={() => openReviewForm(employee)}
                        >
                          Review
                        </button>

                      )}

                    </td>

                  </tr>

                ))}

                {employees.length === 0 && (
                  <tr>
                    <td colSpan="5">
                      No employees found.
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </main>

  );

}
