import { COLORS, NAV } from "../theme";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ active, onNav }) {
  const { user, logout } = useAuth();
  const nav = NAV[user.role] || NAV.Employee;

  return (
    <div style={{ width: 230, minHeight: "100vh", background: COLORS.sidebar, display: "flex", flexDirection: "column", flexShrink: 0 }}>
      {/* Logo */}
      <div style={{ padding: "24px 20px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 28 }}>🍛</span>
          <div>
            <p style={{ color: "#fff", fontWeight: 800, margin: 0, fontSize: 15, letterSpacing: 0.3 }}>Spice Garden</p>
            <p style={{ color: COLORS.accent, fontSize: 11, margin: 0, fontWeight: 600 }}>Restaurant Chain</p>
          </div>
        </div>
      </div>
      {/* Nav */}
      <nav style={{ flex: 1, padding: "16px 12px" }}>
        {nav.map((item) => {
          const isActive = active === item.id;
          return (
            <button key={item.id} onClick={() => onNav(item.id)}
              style={{
                display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", borderRadius: 8, border: "none", cursor: "pointer", marginBottom: 2, transition: "all .15s",
                background: isActive ? COLORS.primary : "transparent", color: isActive ? "#fff" : "rgba(255,255,255,0.55)", fontWeight: isActive ? 600 : 400, fontSize: 14, textAlign: "left"
              }}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </button>
          );
        })}
      </nav>
      {/* User block */}
      <div style={{ padding: 16, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>👤</div>
          <div style={{ minWidth: 0 }}>
            <p style={{ color: "#fff", fontSize: 13, fontWeight: 600, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</p>
            <p style={{ color: COLORS.accent, fontSize: 11, margin: 0 }}>{user.role}</p>
          </div>
        </div>
        <button onClick={logout} style={{ width: "100%", padding: "7px", borderRadius: 7, border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "rgba(255,255,255,0.7)", fontSize: 12, cursor: "pointer" }}>
          Log Out
        </button>
      </div>
    </div>
  );
}
