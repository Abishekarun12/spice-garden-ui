import { useState } from "react";
import { COLORS } from "../theme";
import { useAuth } from "../context/AuthContext";
import { apiErrorMessage } from "../api/client";

const DEMO_ACCOUNTS = [
  { role: "Super Admin", email: "superadmin@spicegarden.com" },
  { role: "Admin", email: "admin@spicegarden.com" },
  { role: "Manager", email: "manager@spicegarden.com" },
  { role: "Employee", email: "employee@spicegarden.com" },
];

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(apiErrorMessage(err, "Invalid email or password."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.pageBg, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ width: 380, background: "#fff", borderRadius: 16, border: `1px solid ${COLORS.border}`, padding: "36px 32px", boxShadow: "0 8px 30px rgba(0,0,0,0.06)" }}>
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <span style={{ fontSize: 40 }}>🍛</span>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: COLORS.text, margin: "8px 0 0" }}>Spice Garden</h1>
          <p style={{ color: COLORS.muted, fontSize: 13, margin: "2px 0 0" }}>Restaurant Chain Management</p>
        </div>

        {error && (
          <div style={{ background: "#F8D7DA", border: "1px solid #F5C2C7", color: "#721C24", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: COLORS.muted, marginBottom: 6 }}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@spicegarden.com"
            style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 14, marginBottom: 16, boxSizing: "border-box" }}
          />
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: COLORS.muted, marginBottom: 6 }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 14, marginBottom: 20, boxSizing: "border-box" }}
          />
          <button
            type="submit"
            disabled={submitting}
            style={{ width: "100%", padding: "11px", borderRadius: 8, border: "none", background: COLORS.primary, color: "#fff", fontSize: 14, fontWeight: 700, cursor: submitting ? "default" : "pointer", opacity: submitting ? 0.7 : 1 }}
          >
            {submitting ? "Signing in…" : "Sign In"}
          </button>
        </form>

        <div style={{ marginTop: 24, paddingTop: 20, borderTop: `1px solid ${COLORS.border}` }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: COLORS.muted, textTransform: "uppercase", letterSpacing: 0.5, margin: "0 0 8px" }}>Demo Accounts (password: password)</p>
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                setEmail(acc.email);
                setPassword("password");
              }}
              style={{ display: "flex", justifyContent: "space-between", width: "100%", padding: "6px 8px", marginBottom: 2, background: "transparent", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 12.5, color: COLORS.text }}
              onMouseEnter={(e) => (e.currentTarget.style.background = COLORS.pageBg)}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <span style={{ fontWeight: 600 }}>{acc.role}</span>
              <span style={{ color: COLORS.muted }}>{acc.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
