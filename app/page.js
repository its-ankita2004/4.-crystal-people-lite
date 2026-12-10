
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import LoadingIndicator from "./LoadingIndicator";
import styles from "./page.module.css";

export default function Home() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      // Send credentials to our backend API
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email,
          password: password
        })
      });

      // Read the response returned by the backend
      const data = await response.json();

      // Handle incorrect credentials
      if (!response.ok) {
        setMessage(data.message);
        return;
      }

      // Successful login
      setMessage("Login successful! Redirecting...");

      // Redirect according to user role
      if (data.user.role === "manager") {
        router.push("/manager");
      } else if (data.user.role === "employee") {
        router.push("/employee");
      }

    } catch (error) {
      setMessage("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.loginContainer}>
      <section className={styles.loginCard}>

        <div className={styles.brand}>
          <div className={styles.brandLogo}>C</div>
          <h2 className={styles.brandName}>Crystal People Lite</h2>
        </div>

        <div className={styles.welcome}>
          <p className={styles.eyebrow}>PEOPLE PERFORMANCE PORTAL</p>
          <h1>Welcome back!</h1>
          <p>
            Sign in to access your performance reviews
            and monthly feedback.
          </p>
        </div>

        <form className={styles.loginForm} onSubmit={handleSubmit}>

          <div className={styles.formGroup}>
            <label htmlFor="email">Work Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@crystalpeople.com"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              required
            />
          </div>

          <button
            className={styles.submitButton}
            type="submit"
            disabled={loading}
          >
            {loading
              ? <LoadingIndicator label="Signing in..." className="loading-indicator-compact" />
              : "Sign in"}
          </button>

        </form>

        {message && (
          <p className={styles.loginMessage} role="status">
            {message}
          </p>
        )}

        <p className={styles.loginFooter}>
          © 2026 Crystal People Lite
        </p>

      </section>
    </main>
  );
}
