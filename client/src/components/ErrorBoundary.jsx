import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // You can log to an error reporting service here
    console.error("ErrorBoundary caught:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background: "#0f172a",
            color: "#fff",
            padding: 24,
            textAlign: "center",
          }}
        >
          <h1 style={{ fontSize: 28, fontWeight: 900, marginBottom: 12 }}>
            Something went wrong
          </h1>
          <p style={{ opacity: 0.7, fontSize: 14, maxWidth: 420, marginBottom: 20 }}>
            An unexpected error occurred. Please refresh the page or go back to login.
          </p>
          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "10px 22px",
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,.15)",
                background: "rgba(255,255,255,.08)",
                color: "#fff",
                fontWeight: 800,
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              Refresh Page
            </button>
            <a
              href="/login"
              style={{
                padding: "10px 22px",
                borderRadius: 12,
                background: "rgba(59,130,246,.85)",
                color: "#fff",
                textDecoration: "none",
                fontWeight: 800,
                fontSize: 13,
              }}
            >
              Go to Login
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
