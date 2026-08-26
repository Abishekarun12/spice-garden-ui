import { COLORS } from "../theme";

// ─── UI Primitives ────────────────────────────────────────────────────────────
export const Badge = ({ color, children }) => {
  const map = {
    green: { bg: "#D4EDDA", text: "#155724" },
    red: { bg: "#F8D7DA", text: "#721C24" },
    yellow: { bg: "#FFF3CD", text: "#856404" },
    blue: { bg: "#D1ECF1", text: "#0C5460" },
    gray: { bg: "#E9ECEF", text: "#495057" },
  };
  const s = map[color] || map.gray;
  return (
    <span style={{ background: s.bg, color: s.text, borderRadius: 12, padding: "2px 10px", fontSize: 12, fontWeight: 600 }}>
      {children}
    </span>
  );
};

export const Card = ({ children, style = {} }) => (
  <div style={{ background: "#fff", borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: "20px 24px", ...style }}>
    {children}
  </div>
);

export const StatCard = ({ label, value, sub, color = COLORS.primary, icon }) => (
  <Card style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 20px" }}>
    <div style={{ width: 48, height: 48, borderRadius: 12, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>
      {icon}
    </div>
    <div>
      <p style={{ fontSize: 12, color: COLORS.muted, margin: 0, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase" }}>{label}</p>
      <p style={{ fontSize: 22, fontWeight: 700, color: COLORS.text, margin: "2px 0 0" }}>{value}</p>
      {sub && <p style={{ fontSize: 12, color: COLORS.muted, margin: 0 }}>{sub}</p>}
    </div>
  </Card>
);

export const SectionHeader = ({ title, action, onAction }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.text, margin: 0 }}>{title}</h2>
    {action && (
      <button onClick={onAction} style={{ background: COLORS.primary, color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
        {action}
      </button>
    )}
  </div>
);

// ─── Simple Bar Chart ─────────────────────────────────────────────────────────
export const BarChart = ({ data }) => {
  const max = Math.max(1, ...data.map((d) => d.revenue));
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 140, paddingTop: 10 }}>
      {data.map((d) => (
        <div key={d.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 2, alignItems: "center" }}>
            <div style={{ width: "65%", height: Math.round((d.expenses / max) * 100), background: "#FDE8E8", borderRadius: "4px 4px 0 0" }} />
          </div>
          <div style={{ width: "100%", position: "relative", marginTop: -Math.round((d.expenses / max) * 100) - 2 }}>
            <div style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "45%", height: Math.round((d.revenue / max) * 100), background: COLORS.primary, borderRadius: "4px 4px 0 0", opacity: 0.85 }} />
          </div>
          <span style={{ fontSize: 11, color: COLORS.muted, marginTop: Math.round((d.revenue / max) * 100) }}>{d.month}</span>
        </div>
      ))}
    </div>
  );
};

// ─── Donut ────────────────────────────────────────────────────────────────────
export const DonutChart = ({ segments }) => {
  let offset = 0;
  const r = 50, cx = 60, cy = 60, circ = 2 * Math.PI * r;
  return (
    <svg width={120} height={120} viewBox="0 0 120 120">
      {segments.map((s, i) => {
        const dash = (s.pct / 100) * circ;
        const gap = circ - dash;
        const el = (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={16}
            strokeDasharray={`${dash} ${gap}`} strokeDashoffset={-offset} style={{ transition: "stroke-dasharray .4s" }} />
        );
        offset += dash;
        return el;
      })}
      <circle cx={cx} cy={cy} r={42} fill="white" />
    </svg>
  );
};

export const Spinner = ({ label = "Loading…" }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 0", color: COLORS.muted, fontSize: 14 }}>
    {label}
  </div>
);

export const Modal = ({ title, onClose, children, width = 480 }) => (
  <div
    onClick={onClose}
    style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "40px 16px", overflowY: "auto", zIndex: 1000 }}
  >
    <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 12, width, maxWidth: "100%", padding: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700, color: COLORS.text, margin: 0 }}>{title}</h2>
        <button onClick={onClose} style={{ border: "none", background: "transparent", fontSize: 18, cursor: "pointer", color: COLORS.muted, lineHeight: 1 }}>✕</button>
      </div>
      {children}
    </div>
  </div>
);

export const ErrorBanner = ({ message }) => (
  <div style={{ background: "#F8D7DA", border: "1px solid #F5C2C7", color: "#721C24", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, fontWeight: 500 }}>
    ⚠️ {message}
  </div>
);
