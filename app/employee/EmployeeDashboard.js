
"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import LoadingIndicator from "../LoadingIndicator";

// Convert database date into a readable month
function formatReviewMonth(dateString) {
  const [year, month] = dateString.split("-");

  const date = new Date(
    Number(year),
    Number(month) - 1,
    1
  );

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric"
  });
}

export default function EmployeeDashboard() {

  const [employee, setEmployee] = useState(null);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // AI insight states
const [aiInsight, setAiInsight] = useState("");
const [aiLoading, setAiLoading] = useState(false);
const [aiError, setAiError] = useState("");
const [loggingOut, setLoggingOut] = useState(false);
  // Fetch the logged-in employee's review history
  useEffect(() => {

    let cancelled = false;

    async function fetchReviews() {

      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          "/api/employee/reviews",
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load performance history."
          );
        }

        if (!cancelled) {
          setEmployee(data.employee);
          setReviews(data.reviews);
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

    fetchReviews();

    return () => {
      cancelled = true;
    };

  }, []);


// Generate AI performance insights
async function handleGenerateInsight() {

  setAiLoading(true);
  setAiError("");
  setAiInsight("");

  try {

    const response = await fetch(
      "/api/employee/ai-insight",
      {
        method: "POST"
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to generate AI insights."
      );
    }

    setAiInsight(data.insight);

  } catch (error) {

    console.error("AI insight error:", error);

    setAiError(error.message);

  } finally {

    setAiLoading(false);

  }
}


// Logout employee
async function handleLogout() {
  setLoggingOut(true);

  try {
    const response = await fetch("/api/logout", {
      method: "POST"
    });

    if (!response.ok) {
      throw new Error("Unable to log out. Please try again.");
    }

    window.location.replace("/");

  } catch (error) {
    console.error("Logout error:", error);

    alert(error.message || "Unable to log out.");

    setLoggingOut(false);
  }
}


  // Latest review is first because the API sorts by month descending
  const latestReview = reviews.length > 0
    ? reviews[0]
    : null;

  // Calculate the latest month's average score
  const latestAverage = latestReview
    ? (
        latestReview.output_quality +
        latestReview.attendance +
        latestReview.teamwork
      ) / 3
    : null;

  return (

    <main className="employee-dashboard">

      {/* Header */}

{/* Header */}
<header className="employee-header">

  <div>
    <p className="employee-brand">
      CRYSTAL PEOPLE LITE
    </p>

    <h1>My Performance Dashboard</h1>

    <p className="employee-welcome">
      Welcome, {employee?.name || "Employee"}!
    </p>
  </div>

  <div className="dashboard-header-actions">

    <span className="employee-role">
      EMPLOYEE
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


      {loading && (
        <LoadingIndicator
          label="Loading your performance history..."
          className="loading-indicator-block employee-loading"
        />
      )}

      {error && (
        <p className="employee-error">
          {error}
        </p>
      )}

      {!loading && !error && (

        <>

          {/* Employee Information */}
          {employee && (
            <section className="employee-profile-card">

              <div>
                <span>Employee ID</span>
                <h3>{employee.employeeCode}</h3>
              </div>

              <div>
                <span>Employee Name</span>
                <h3>{employee.name}</h3>
              </div>

              <div>
                <span>Work Email</span>
                <h3>{employee.email}</h3>
              </div>

            </section>
          )}

          {/* Performance Summary */}
          <section className="employee-summary-grid">

            <div className="employee-summary-card">
              <p>Total Monthly Reviews</p>
              <h2>{reviews.length}</h2>
            </div>

            <div className="employee-summary-card">
              <p>Latest Review Average</p>
              <h2>
                {latestAverage !== null
                  ? latestAverage.toFixed(1) + " / 5"
                  : "—"}
              </h2>
            </div>

            <div className="employee-summary-card">
              <p>Latest Review</p>
              <h2 className="latest-month">
                {latestReview
                  ? formatReviewMonth(latestReview.review_month)
                  : "Not available"}
              </h2>
            </div>

          </section>



{/* AI PERFORMANCE INSIGHTS */}

<section className="ai-insight-section">

  <div className="ai-insight-heading">
    <div>
      <h2>AI Performance Insights</h2>

      <p>
        Understand your performance and discover
        practical improvement suggestions.
      </p>
    </div>
  </div>

  <button
    type="button"
    className="ai-generate-button"
    onClick={handleGenerateInsight}
    disabled={aiLoading || reviews.length === 0}
  >
    {aiLoading
      ? <LoadingIndicator label="Generating AI Insights..." className="loading-indicator-compact" />
      : "Generate AI Insights"}
  </button>

  {aiError && (
    <p className="ai-error">
      {aiError}
    </p>
  )}


{aiInsight && (
  <div className="ai-insight-result">
    <h3>AI Analysis Result</h3>

    <p className="ai-disclaimer">
      AI-generated guidance based on your saved reviews.
      Your official scores remain unchanged.
    </p>

    <div className="ai-insight-text">
      <ReactMarkdown>{aiInsight}</ReactMarkdown>
    </div>
  </div>
)}


  {reviews.length === 0 && (
    <p className="ai-help-text">
      AI insights will be available after your manager
      submits your first performance review.
    </p>
  )}

</section>


          {/* Review Timeline */}
          <section className="performance-timeline">

            <div className="timeline-heading">
              <h2>My Performance History</h2>

              <p>
                Monthly scores and manager feedback
              </p>
            </div>

            {reviews.length === 0 ? (

              <div className="empty-reviews">
                <h3>No reviews available yet</h3>

                <p>
                  Your manager has not submitted
                  any monthly performance reviews.
                </p>
              </div>

            ) : (

              <div className="timeline-list">

                {reviews.map((review) => (

                  <article
                    className="timeline-card"
                    key={review.id}
                  >

                    <div className="timeline-card-header">

                      <div>
                        <span className="timeline-label">
                          MONTHLY REVIEW
                        </span>

                        <h3>
                          {formatReviewMonth(
                            review.review_month
                          )}
                        </h3>
                      </div>

                      <span className="review-completed">
                        Reviewed
                      </span>

                    </div>

                    {/* Three Performance Scores */}
                    <div className="performance-scores">

                      <div className="performance-score">
                        <span>Output Quality</span>
                        <strong>
                          {review.output_quality}/5
                        </strong>
                      </div>

                      <div className="performance-score">
                        <span>Attendance</span>
                        <strong>
                          {review.attendance}/5
                        </strong>
                      </div>

                      <div className="performance-score">
                        <span>Teamwork</span>
                        <strong>
                          {review.teamwork}/5
                        </strong>
                      </div>

                    </div>

                    {/* Manager Feedback */}
                    <div className="manager-feedback">

                      <h4>Manager Feedback</h4>

                      <p>{review.comment}</p>

                    </div>

                    <p className="review-date">
                      Submitted on:{" "}
                      {new Date(
                        review.created_at
                      ).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric"
                      })}
                    </p>

                  </article>

                ))}

              </div>

            )}

          </section>

        </>

      )}

    </main>

  );

}
