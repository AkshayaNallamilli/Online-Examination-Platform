export default function Unauthorized() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      <div
        style={{
          width: 520,
          maxWidth: "92vw",
          background: "#fff",
          borderRadius: 18,
          padding: 22,
          boxShadow: "0 18px 45px rgba(2,6,23,0.25)",
          textAlign: "center",
          fontWeight: 800,
        }}
      >
        You are not allowed to access this page.
      </div>
    </div>
  );
}
