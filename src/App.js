import { useState, useEffect, useContext, createContext, useCallback, useRef } from "react";

// â”€â”€â”€ API SERVICE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const BASE = "http://localhost:8000/api";
const tk = () => localStorage.getItem("sg_token");
const stk = (t) => localStorage.setItem("sg_token", t);
const clTk = () => localStorage.removeItem("sg_token");
const stUsr = (u) => localStorage.setItem("sg_user", JSON.stringify(u));
const clUsr = () => localStorage.removeItem("sg_user");
const gUsr = () => { try { return JSON.parse(localStorage.getItem("sg_user")); } catch { return null; } };

async function req(method, path, body = null, isForm = false) {
  const h = { Accept: "application/json" };
  if (!isForm) h["Content-Type"] = "application/json";
  if (tk()) h["Authorization"] = `Bearer ${tk()}`;
  const cfg = { method, headers: h };
  if (body) cfg.body = isForm ? body : JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, cfg);
  if (res.status === 401) { clTk(); clUsr(); window.location.href = "#/login"; return; }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const e = new Error(data.message || "Request failed"); e.errors = data.errors || {}; e.status = res.status; throw e; }
  return data;
}

const qs = (p, params = {}) => { const q = new URLSearchParams(params).toString(); return req("GET", q ? `${p}?${q}` : p); };
const ps = (p, b) => req("POST", p, b);
const pu = (p, b) => req("PUT", p, b);
const dl = (p) => req("DELETE", p);
const pf = (p, b) => req("POST", p, b, true);

const API = {
  auth: {
    login: (b) => ps("/login", b),
    logout: () => ps("/logout"),
    me: () => qs("/me"),
    profile: (b) => pu("/profile", b),
    changePw: (b) => ps("/change-password", b),
  },
  franchise: {
    list: (p) => qs("/franchises", p),
    get: (id) => qs(`/franchises/${id}`),
    create: (b) => ps("/franchises", b),
    update: (id, b) => pu(`/franchises/${id}`, b),
    delete: (id) => dl(`/franchises/${id}`),
    dashboard: (id) => qs(`/franchises/${id}/dashboard`),
    stats: () => qs("/dashboard/stats"),
  },
  employee: {
    list: (p) => qs("/employees", p),
    get: (id) => qs(`/employees/${id}`),
    create: (b) => ps("/employees", b),
    update: (id, b) => pu(`/employees/${id}`, b),
    delete: (id) => dl(`/employees/${id}`),
  },
  attendance: {
    list: (p) => qs("/attendance", p),
    create: (b) => ps("/attendance", b),
    update: (id, b) => pu(`/attendance/${id}`, b),
    delete: (id) => dl(`/attendance/${id}`),
    today: (p) => qs("/attendance/today", p),
    summary: (p) => qs("/attendance/summary", p),
    monthly: (eId, m, y) => qs(`/attendance/employee/${eId}/${m}/${y}`),
  },
  inventory: {
    list: (p) => qs("/inventory", p),
    get: (id) => qs(`/inventory/${id}`),
    create: (b) => ps("/inventory", b),
    update: (id, b) => pu(`/inventory/${id}`, b),
    delete: (id) => dl(`/inventory/${id}`),
    stock: (id, b) => ps(`/inventory/${id}/stock`, b),
    history: (id) => qs(`/inventory/${id}/history`),
    lowStock: (p) => qs("/inventory/low-stock", p),
  },
  expense: {
    list: (p) => qs("/expenses", p),
    get: (id) => qs(`/expenses/${id}`),
    create: (fd) => pf("/expenses", fd),
    update: (id, fd) => pf(`/expenses/${id}`, fd),
    delete: (id) => dl(`/expenses/${id}`),
    approve: (id) => ps(`/expenses/${id}/approve`),
    reject: (id, r) => ps(`/expenses/${id}/reject`, { reason: r }),
    cats: () => qs("/expense-categories"),
  },
  salary: {
    list: (p) => qs("/salary", p),
    create: (b) => ps("/salary", b),
    update: (id, b) => pu(`/salary/${id}`, b),
    generate: (b) => ps("/salary/generate", b),
    markPaid: (id, pm) => ps(`/salary/${id}/mark-paid`, { payment_mode: pm }),
    bulk: (ids, pm) => ps("/salary/bulk-disburse", { ids, payment_mode: pm }),
  },
  sales: {
    list: (p) => qs("/sales", p),
    create: (b) => ps("/sales", b),
    update: (id, b) => pu(`/sales/${id}`, b),
    delete: (id) => dl(`/sales/${id}`),
    monthly: (p) => qs("/sales/monthly-summary", p),
  },
  reports: {
    network: (p) => qs("/reports/network", p),
    profitLoss: (p) => qs("/reports/profit-loss", p),
    salary: (m, y, p) => qs(`/reports/salary/${m}/${y}`, p),
    attendance: (p) => qs("/reports/attendance", p),
    inventory: (p) => qs("/reports/inventory", p),
    franchise: (id, p) => qs(`/reports/franchise/${id}`, p),
  },
  users: {
    list: (p) => qs("/users", p),
    create: (b) => ps("/users", b),
    update: (id, b) => pu(`/users/${id}`, b),
    delete: (id) => dl(`/users/${id}`),
    toggle: (id) => ps(`/users/${id}/toggle-status`),
  },
};

// â”€â”€â”€ ROLE PERMISSIONS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const PERMS = {
  super_admin: {
    canViewAll: true, canManageFranchises: true, canManageUsers: true,
    canApproveExpenses: true, canViewReports: true, canManageSalary: true,
    canManageInventory: true, canManageEmployees: true, canRecordSales: true,
    canMarkAttendance: true, canManagePermissions: true,
  },
  franchise_manager: {
    canViewAll: false, canManageFranchises: true, canManageUsers: true,
    canApproveExpenses: true, canViewReports: true, canManageSalary: true,
    canManageInventory: true, canManageEmployees: true, canRecordSales: true,
    canMarkAttendance: true, canManagePermissions: true,
  },
  manager: {
    canViewAll: false, canManageFranchises: false, canManageUsers: false,
    canApproveExpenses: false, canViewReports: true, canManageSalary: false,
    canManageInventory: true, canManageEmployees: false, canRecordSales: true,
    canMarkAttendance: true, canManagePermissions: false,
  },
  employee: {
    canViewAll: false, canManageFranchises: false, canManageUsers: false,
    canApproveExpenses: false, canViewReports: false, canManageSalary: false,
    canManageInventory: false, canManageEmployees: false, canRecordSales: false,
    canMarkAttendance: false, canManagePermissions: false,
  },
};

const hasPerm = (user, perm) => user ? (PERMS[user.role]?.[perm] ?? false) : false;

// â”€â”€â”€ AUTH CONTEXT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const AuthCtx = createContext(null);
function AuthProvider({ children }) {
  const [user, setUser] = useState(gUsr);
  const [loading, setLoading] = useState(!!tk());

  useEffect(() => {
    if (tk()) {
      API.auth.me().then(d => { setUser(d.user); stUsr(d.user); }).catch(() => { clTk(); clUsr(); setUser(null); }).finally(() => setLoading(false));
    } else setLoading(false);
  }, []);

  const login = async (email, password) => {
    const d = await API.auth.login({ email, password });
    stk(d.access_token); stUsr(d.user); setUser(d.user);
    return d.user;
  };

  const logout = async () => {
    try { await API.auth.logout(); } catch { }
    clTk(); clUsr(); setUser(null);
  };

  const refreshUser = async () => {
    const d = await API.auth.me(); stUsr(d.user); setUser(d.user);
  };

  return <AuthCtx.Provider value={{ user, loading, login, logout, refreshUser, hasPerm: (p) => hasPerm(user, p) }}>
    {children}
  </AuthCtx.Provider>;
}
const useAuth = () => useContext(AuthCtx);

// â”€â”€â”€ TOAST CONTEXT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const ToastCtx = createContext(null);
function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4000);
  }, []);
  return <ToastCtx.Provider value={{ toast: add }}>
    {children}
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 10 }}>
      {toasts.map(t => (
        <div key={t.id} style={{ padding: "12px 20px", borderRadius: 10, fontFamily: "Syne, sans-serif", fontWeight: 600, fontSize: 14, background: t.type === "success" ? "#1A2E1A" : t.type === "error" ? "#2E1A1A" : "#1A1E2E", color: t.type === "success" ? "#4ADE80" : t.type === "error" ? "#F87171" : "#93C5FD", boxShadow: "0 4px 24px rgba(0,0,0,.4)", border: `1px solid ${t.type === "success" ? "#4ADE8040" : t.type === "error" ? "#F8717140" : "#93C5FD40"}`, animation: "slideIn .2s ease", maxWidth: 360 }}>
          {t.type === "success" ? "âœ“ " : t.type === "error" ? "âœ• " : "â„¹ "}{t.msg}
        </div>
      ))}
    </div>
  </ToastCtx.Provider>;
}
const useToast = () => useContext(ToastCtx);

// â”€â”€â”€ HOOKS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function useApi(apiFn, deps = [], opts = {}) {
  const [data, setData] = useState(opts.initial ?? null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async (...args) => {
    setLoading(true); setError(null);
    try { const d = await apiFn(...args); setData(d); return d; }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
    // eslint-disable-next-line
  }, deps);

  useEffect(() => { fetch(); }, [fetch]);
  return { data, loading, error, refetch: fetch, setData };
}

// â”€â”€â”€ DESIGN TOKENS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const C = {
  bg: "#0A0A0F",
  sidebar: "#0D0D14",
  card: "#111118",
  cardHov: "#16161F",
  border: "#1E1E2E",
  borderLt: "#252535",
  primary: "#C8412A",
  primaryLt: "#E8573E",
  accent: "#F5A623",
  gold: "#F0C040",
  success: "#22C55E",
  danger: "#EF4444",
  warning: "#F59E0B",
  info: "#3B82F6",
  purple: "#8B5CF6",
  text: "#E8E8F0",
  textMd: "#9090B0",
  textSm: "#606080",
  white: "#FFFFFF",
};

const FONT_HEAD = "'Syne', 'Space Grotesk', sans-serif";
const FONT_BODY = "'DM Sans', 'Manrope', sans-serif";

// â”€â”€â”€ UI PRIMITIVES â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const Badge = ({ color = "gray", children, small }) => {
  const map = { green: [C.success + "20", C.success], red: [C.danger + "20", C.danger], yellow: [C.warning + "20", C.warning], blue: [C.info + "20", C.info], purple: [C.purple + "20", C.purple], gold: [C.gold + "20", C.gold], gray: ["#FFFFFF10", C.textMd] };
  const [bg, fg] = map[color] || map.gray;
  return <span style={{ background: bg, color: fg, border: `1px solid ${fg}30`, borderRadius: 6, padding: small ? "2px 7px" : "3px 10px", fontSize: small ? 11 : 12, fontWeight: 700, fontFamily: FONT_HEAD, letterSpacing: 0.3, whiteSpace: "nowrap" }}>{children}</span>;
};

const Btn = ({ children, onClick, variant = "primary", size = "md", disabled, loading: ld, full, type = "button", style: extra = {} }) => {
  const vs = { primary: { bg: C.primary, hover: C.primaryLt, text: C.white }, secondary: { bg: C.border, hover: C.borderLt, text: C.text }, danger: { bg: C.danger + "20", hover: C.danger + "35", text: C.danger }, success: { bg: C.success + "20", hover: C.success + "35", text: C.success }, ghost: { bg: "transparent", hover: C.border, text: C.textMd } };
  const v = vs[variant] || vs.primary;
  const sz = size === "sm" ? "7px 14px" : size === "lg" ? "13px 28px" : "10px 20px";
  const [hov, setHov] = useState(false);
  return <button type={type} onClick={onClick} disabled={disabled || ld} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
    style={{ background: hov ? v.hover : v.bg, color: v.text, border: variant === "primary" ? "none" : `1px solid ${C.border}`, borderRadius: 8, padding: sz, fontSize: size === "sm" ? 12 : 13, fontWeight: 700, fontFamily: FONT_HEAD, cursor: disabled || ld ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1, transition: "all .15s", width: full ? "100%" : "auto", display: "inline-flex", alignItems: "center", gap: 7, whiteSpace: "nowrap", ...extra }}>
    {ld ? <span style={{ display: "inline-block", width: 12, height: 12, border: "2px solid currentColor", borderTopColor: "transparent", borderRadius: "50%", animation: "spin .7s linear infinite" }} /> : null}
    {children}
  </button>;
};

const Input = ({ label, error, ...props }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: C.textMd, fontFamily: FONT_HEAD, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6 }}>{label}</label>}
    <input {...props} style={{ width: "100%", background: C.bg, border: `1px solid ${error ? C.danger : C.border}`, borderRadius: 8, padding: "10px 14px", fontSize: 14, color: C.text, fontFamily: FONT_BODY, outline: "none", boxSizing: "border-box", transition: "border .15s" }} onFocus={e => e.target.style.borderColor = error ? C.danger : C.primary} onBlur={e => e.target.style.borderColor = error ? C.danger : C.border} />
    {error && <p style={{ color: C.danger, fontSize: 11, margin: "4px 0 0", fontFamily: FONT_BODY }}>{error}</p>}
  </div>
);

const Select = ({ label, children, error, ...props }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: C.textMd, fontFamily: FONT_HEAD, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6 }}>{label}</label>}
    <select {...props} style={{ width: "100%", background: C.bg, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", fontSize: 14, color: C.text, fontFamily: FONT_BODY, outline: "none", boxSizing: "border-box" }}>
      {children}
    </select>
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: C.textMd, fontFamily: FONT_HEAD, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 6 }}>{label}</label>}
    <textarea {...props} style={{ width: "100%", background: C.bg, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", fontSize: 14, color: C.text, fontFamily: FONT_BODY, outline: "none", boxSizing: "border-box", minHeight: 90, resize: "vertical" }} />
  </div>
);

const Card = ({ children, style = {}, onClick }) => (
  <div onClick={onClick} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24, ...style, cursor: onClick ? "pointer" : "default" }}>{children}</div>
);

const StatCard = ({ label, value, sub, icon, color = C.primary, trend }) => (
  <Card style={{ position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", top: 0, right: 0, width: 80, height: 80, background: `radial-gradient(circle at top right, ${color}15, transparent 70%)`, borderRadius: "0 14px 0 0" }} />
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div>
        <p style={{ fontSize: 11, fontWeight: 700, color: C.textMd, fontFamily: FONT_HEAD, letterSpacing: 1, textTransform: "uppercase", margin: "0 0 10px" }}>{label}</p>
        <p style={{ fontSize: 26, fontWeight: 800, color: C.text, fontFamily: FONT_HEAD, margin: "0 0 4px", letterSpacing: -0.5 }}>{value}</p>
        {sub && <p style={{ fontSize: 12, color: C.textMd, fontFamily: FONT_BODY, margin: 0 }}>{sub}</p>}
        {trend !== undefined && <p style={{ fontSize: 12, color: trend >= 0 ? C.success : C.danger, fontFamily: FONT_BODY, margin: "4px 0 0", fontWeight: 600 }}>{trend >= 0 ? "â–²" : "â–¼"} {Math.abs(trend)}% vs last month</p>}
      </div>
      <div style={{ fontSize: 28, width: 52, height: 52, background: color + "15", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${color}25`, flexShrink: 0 }}>{icon}</div>
    </div>
  </Card>
);

const Modal = ({ open, onClose, title, children, width = 560 }) => {
  if (!open) return null;
  return <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.75)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={(e) => e.target === e.currentTarget && onClose()}>
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, width: "100%", maxWidth: width, maxHeight: "90vh", overflow: "auto", boxShadow: "0 25px 80px rgba(0,0,0,.8)" }}>
      <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, fontFamily: FONT_HEAD, color: C.text }}>{title}</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", color: C.textMd, fontSize: 22, cursor: "pointer", lineHeight: 1, padding: 4 }}>Ã—</button>
      </div>
      <div style={{ padding: 24 }}>{children}</div>
    </div>
  </div>;
};

const Table = ({ cols, rows, loading, empty = "No records found" }) => (
  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, fontFamily: FONT_BODY }}>
      <thead>
        <tr style={{ borderBottom: `1px solid ${C.border}` }}>
          {cols.map(c => <th key={c.key} style={{ padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: C.textMd, fontFamily: FONT_HEAD, letterSpacing: 0.8, textTransform: "uppercase", whiteSpace: "nowrap" }}>{c.label}</th>)}
        </tr>
      </thead>
      <tbody>
        {loading ? (
          <tr><td colSpan={cols.length} style={{ padding: 40, textAlign: "center", color: C.textMd }}>
            <span style={{ display: "inline-block", width: 24, height: 24, border: `2px solid ${C.border}`, borderTopColor: C.primary, borderRadius: "50%", animation: "spin .7s linear infinite" }} />
          </td></tr>
        ) : rows.length === 0 ? (
          <tr><td colSpan={cols.length} style={{ padding: 40, textAlign: "center", color: C.textSm, fontStyle: "italic" }}>{empty}</td></tr>
        ) : rows.map((r, i) => (
          <tr key={r.id ?? i} style={{ borderBottom: `1px solid ${C.border}`, transition: "background .1s" }} onMouseEnter={e => e.currentTarget.style.background = C.cardHov} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            {cols.map(c => <td key={c.key} style={{ padding: "13px 14px", color: C.text, verticalAlign: "middle", whiteSpace: c.wrap ? "normal" : "nowrap" }}>
              {c.render ? c.render(r) : r[c.key]}
            </td>)}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const PageHeader = ({ title, subtitle, action }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 28 }}>
    <div>
      <h1 style={{ fontSize: 28, fontWeight: 900, color: C.text, fontFamily: FONT_HEAD, margin: "0 0 4px", letterSpacing: -0.5 }}>{title}</h1>
      {subtitle && <p style={{ color: C.textMd, margin: 0, fontSize: 14, fontFamily: FONT_BODY }}>{subtitle}</p>}
    </div>
    {action}
  </div>
);

const Tabs = ({ tabs, active, onChange }) => (
  <div style={{ display: "flex", gap: 4, background: C.bg, borderRadius: 10, padding: 4, border: `1px solid ${C.border}`, marginBottom: 24, overflowX: "auto" }}>
    {tabs.map(t => <button key={t.id} onClick={() => onChange(t.id)} style={{ padding: "8px 18px", borderRadius: 7, border: "none", background: active === t.id ? C.primary : "transparent", color: active === t.id ? C.white : C.textMd, fontSize: 13, fontWeight: 700, fontFamily: FONT_HEAD, cursor: "pointer", whiteSpace: "nowrap", transition: "all .15s" }}>{t.label}</button>)}
  </div>
);

const Spinner = () => <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: 60 }}><span style={{ width: 32, height: 32, border: `3px solid ${C.border}`, borderTopColor: C.primary, borderRadius: "50%", animation: "spin .7s linear infinite", display: "block" }} /></div>;

const fmt = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const pct = (a, b) => b > 0 ? Math.round((a / b) * 100) : 0;
const fmtN = (n) => Number(n || 0).toLocaleString("en-IN");
const today = () => new Date().toISOString().split("T")[0];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// â”€â”€â”€ MINI CHART â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const SparkBar = ({ data, color = C.primary, height = 60 }) => {
  if (!data?.length) return null;
  const max = Math.max(...data.map(d => d.value || 0)) || 1;
  return <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height }}>
    {data.map((d, i) => <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
      <div style={{ width: "100%", height: Math.max(4, (d.value / max) * (height - 16)), background: d.highlight ? color : color + "50", borderRadius: "3px 3px 0 0", transition: "height .3s" }} />
      <span style={{ fontSize: 10, color: C.textSm, fontFamily: FONT_HEAD, textAlign: "center" }}>{d.label}</span>
    </div>)}
  </div>;
};

// â”€â”€â”€ LOGIN PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLd] = useState(false);
  const [errors, setErrs] = useState({});

  const handleSubmit = async () => {
    if (!form.email || !form.password) { setErrs({ email: !form.email ? "Required" : "", password: !form.password ? "Required" : "" }); return; }
    setLd(true); setErrs({});
    try {
      const user = await login(form.email, form.password);
      toast(`Welcome back, ${user.name}!`);
      window.location.hash = "/dashboard";
    } catch (e) {
      setErrs({ email: e.message }); toast(e.message, "error");
    } finally { setLd(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_BODY, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 400, height: 400, background: `radial-gradient(circle, ${C.primary}15, transparent 70%)`, top: "10%", left: "5%", borderRadius: "50%" }} />
      <div style={{ position: "absolute", width: 300, height: 300, background: `radial-gradient(circle, ${C.accent}10, transparent 70%)`, bottom: "15%", right: "10%", borderRadius: "50%" }} />
      <div style={{ width: "100%", maxWidth: 420, padding: 20, position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>ðŸ›</div>
          <h1 style={{ fontFamily: FONT_HEAD, fontSize: 28, fontWeight: 900, color: C.text, margin: "0 0 6px", letterSpacing: -0.5 }}>Spice Garden</h1>
          <p style={{ color: C.textMd, margin: 0, fontSize: 14 }}>Restaurant Chain Management</p>
        </div>
        <Card>
          <h2 style={{ fontFamily: FONT_HEAD, fontSize: 20, fontWeight: 800, color: C.text, margin: "0 0 24px" }}>Sign In</h2>
          <Input label="Email Address" type="email" placeholder="admin@spicegarden.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} error={errors.email} onKeyDown={e => e.key === "Enter" && handleSubmit()} />
          <Input label="Password" type="password" placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} error={errors.password} onKeyDown={e => e.key === "Enter" && handleSubmit()} />
          <Btn full size="lg" loading={loading} onClick={handleSubmit}>Sign In â†’</Btn>
          <div style={{ marginTop: 20, padding: 14, background: C.bg, borderRadius: 8, border: `1px solid ${C.border}` }}>
            <p style={{ fontSize: 12, color: C.textMd, margin: "0 0 6px", fontWeight: 700 }}>Demo Accounts:</p>
            {[["Super Admin", "admin@spicegarden.com"], ["Franchise Mgr", "rajan@spicegarden.com"]].map(([r, e]) => (
              <button key={e} onClick={() => setForm({ email: e, password: "password" })} style={{ background: "none", border: "none", color: C.primary, fontSize: 12, cursor: "pointer", display: "block", padding: "2px 0", fontFamily: FONT_BODY }}>{r}: {e}</button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// â”€â”€â”€ SIDEBAR â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const NAV_ITEMS = [
  { id: "dashboard", icon: "⬡", label: "Dashboard", roles: ["super_admin", "franchise_manager", "manager", "employee"] },
  { id: "franchises", icon: "🏪", label: "Franchises", roles: ["super_admin", "franchise_manager"] },
  { id: "employees", icon: "👥", label: "Employees", roles: ["super_admin", "franchise_manager", "manager"] },
  { id: "attendance", icon: "📋", label: "Attendance", roles: ["super_admin", "franchise_manager", "manager", "employee"] },
  { id: "inventory", icon: "📦", label: "Inventory", roles: ["super_admin", "franchise_manager", "manager"] },
  { id: "expenses", icon: "💸", label: "Expenses", roles: ["super_admin", "franchise_manager", "manager"] },
  { id: "salary", icon: "💼", label: "Salary", roles: ["super_admin", "franchise_manager"] },
  { id: "sales", icon: "📈", label: "Daily Sales", roles: ["super_admin", "franchise_manager", "manager"] },
  { id: "reports", icon: "📊", label: "Reports", roles: ["super_admin", "franchise_manager", "manager"] },
  { id: "permissions", icon: "🔐", label: "Permissions", roles: ["super_admin", "franchise_manager"] },
  { id: "users", icon: "⚙️", label: "Users", roles: ["super_admin"] },
];

const ROLE_COLORS = { super_admin: C.primary, franchise_manager: C.accent, manager: C.info, employee: C.success };
const ROLE_LABELS = { super_admin: "Super Admin", franchise_manager: "Franchise Manager", manager: "Manager", employee: "Employee" };

function Sidebar({ page, setPage }) {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const visible = NAV_ITEMS.filter(n => n.roles.includes(user?.role));

  return (
    <div
      style={{
        width: collapsed ? 68 : 230,
        minHeight: "100vh",
        background: C.sidebar,
        borderRight: `1px solid ${C.border}`,
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        transition: "width .2s",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          padding: collapsed ? "20px 10px" : "20px 18px",
          borderBottom: `1px solid ${C.border}`,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ fontSize: 26, flexShrink: 0 }}>🍛</span>

        {!collapsed && (
          <div>
            <p style={{ color: C.text, fontWeight: 900, margin: 0, fontSize: 15, fontFamily: FONT_HEAD, letterSpacing: 0.2 }}>
              Spice Garden
            </p>
            <p style={{ color: C.accent, fontSize: 10, margin: 0, fontWeight: 700, fontFamily: FONT_HEAD, letterSpacing: 0.5 }}>
              CHAIN MGMT
            </p>
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            marginLeft: "auto",
            background: "none",
            border: "none",
            color: C.textSm,
            fontSize: 16,
            cursor: "pointer",
            flexShrink: 0,
            padding: 2,
          }}
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>

      <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
        {visible.map(item => {
          const active = page === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              title={collapsed ? item.label : ""}
              style={{
                display: "flex",
                alignItems: "center",
                gap: collapsed ? 0 : 10,
                width: "100%",
                padding: collapsed ? "10px" : "10px 12px",
                borderRadius: 9,
                border: "none",
                cursor: "pointer",
                marginBottom: 2,
                background: active ? C.primary : "transparent",
                color: active ? C.white : C.textMd,
                fontWeight: active ? 700 : 500,
                fontSize: 13,
                fontFamily: FONT_HEAD,
                textAlign: "left",
                transition: "all .15s",
                justifyContent: collapsed ? "center" : "flex-start",
              }}
            >
              <span style={{ fontSize: 16, flexShrink: 0 }}>{item.icon}</span>
              {!collapsed && item.label}
            </button>
          );
        })}
      </nav>

      <div style={{ padding: collapsed ? "12px 8px" : "12px 16px", borderTop: `1px solid ${C.border}` }}>
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: (ROLE_COLORS[user?.role] || C.primary) + "30",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 15,
                border: `1px solid ${ROLE_COLORS[user?.role] || C.primary}40`,
                flexShrink: 0,
              }}
            >
              {user?.name?.[0]?.toUpperCase() || "?"}
            </div>

            <div style={{ minWidth: 0 }}>
              <p
                style={{
                  color: C.text,
                  fontSize: 13,
                  fontWeight: 700,
                  margin: 0,
                  fontFamily: FONT_HEAD,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {user?.name}
              </p>

              <Badge
                color={
                  user?.role === "super_admin"
                    ? "red"
                    : user?.role === "franchise_manager"
                      ? "gold"
                      : user?.role === "manager"
                        ? "blue"
                        : "green"
                }
                small
              >
                {ROLE_LABELS[user?.role]}
              </Badge>
            </div>
          </div>
        )}

        <Btn variant="ghost" size="sm" onClick={logout} full style={{ justifyContent: collapsed ? "center" : "flex-start" }}>
          {collapsed ? "↩" : "Sign Out"}
        </Btn>
      </div>
    </div>
  );
}
// â”€â”€â”€ DASHBOARD PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function DashboardPage() {
  const { user } = useAuth();
  const { data: stats, loading } = useApi(() => API.franchise.stats());
  const { data: franchises } = useApi(() => API.franchise.list());

  if (loading) return <Spinner />;
  const s = stats || {};
  const trend = s.trend || [];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0]} 👋`}
        subtitle={`${ROLE_LABELS[user?.role]} · ${new Date().toLocaleDateString("en-IN", { dateStyle: "long" })}`}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
        <StatCard label="Monthly Revenue" value={fmt(s.total_revenue)} icon="💹" color={C.success} sub={`${s.franchise_count || 1} active franchise(s)`} />
        <StatCard label="Monthly Expenses" value={fmt(s.total_expenses)} icon="💸" color={C.danger} sub="Approved expenses only" />
        <StatCard label="Net Profit" value={fmt(s.net_profit)} icon="🏆" color={C.primary} sub={`${s.profit_margin || 0}% margin`} />
        <StatCard label="Low Stock Alerts" value={fmtN(s.low_stock_count)} icon="⚠️" color={C.warning} sub={`${s.pending_expenses || 0} pending approvals`} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 24 }}>
        <Card>
          <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.text, margin: "0 0 20px" }}>
            Revenue vs Expenses — 6 Months
          </p>

          <div style={{ display: "flex", gap: 3, alignItems: "flex-end", height: 120 }}>
            {trend.map((t, i) => {
              const max = Math.max(...trend.map(x => x.revenue), 1);
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                  <div style={{ width: "100%", display: "flex", gap: 2, alignItems: "flex-end", height: 100 }}>
                    <div style={{ flex: 1, height: Math.max(4, (t.revenue / max) * 100), background: C.primary, borderRadius: "3px 3px 0 0" }} />
                    <div style={{ flex: 1, height: Math.max(4, (t.expenses / max) * 100), background: C.danger + "60", borderRadius: "3px 3px 0 0" }} />
                  </div>
                  <span style={{ fontSize: 10, color: C.textSm, fontFamily: FONT_HEAD }}>{t.month}</span>
                </div>
              );
            })}
          </div>

          <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
            {[["Revenue", C.primary], ["Expenses", C.danger + "90"]].map(([l, c]) => (
              <span key={l} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: C.textMd, fontFamily: FONT_BODY }}>
                <span style={{ width: 10, height: 10, borderRadius: 2, background: c, display: "inline-block" }} />
                {l}
              </span>
            ))}
          </div>
        </Card>

        <Card>
          <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.text, margin: "0 0 16px" }}>
            Expense Breakdown
          </p>

          {[["Ingredients", 42, C.primary], ["Salary", 31, C.accent], ["Utilities", 14, C.info], ["Other", 13, C.textMd]].map(([l, p, col]) => (
            <div key={l} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: C.textMd, fontFamily: FONT_BODY, marginBottom: 4 }}>
                <span>{l}</span>
                <span style={{ fontWeight: 700, color: C.text }}>{p}%</span>
              </div>
              <div style={{ height: 5, background: C.border, borderRadius: 3 }}>
                <div style={{ width: `${p}%`, height: "100%", background: col, borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </Card>
      </div>

      {franchises?.data?.length > 0 && (
        <Card>
          <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.text, margin: "0 0 16px" }}>
            Franchise Overview
          </p>

          <Table
            cols={[
              { key: "name", label: "Franchise" },
              { key: "city", label: "City" },
              { key: "monthly_revenue", label: "Revenue", render: r => <span style={{ color: C.success, fontWeight: 700 }}>{fmt(r.monthly_revenue)}</span> },
              { key: "monthly_expenses", label: "Expenses", render: r => <span style={{ color: C.danger }}>{fmt(r.monthly_expenses)}</span> },
              { key: "net_profit", label: "Profit", render: r => <span style={{ color: r.net_profit >= 0 ? C.success : C.danger, fontWeight: 700 }}>{fmt(r.net_profit)}</span> },
              { key: "status", label: "Status", render: r => <Badge color={r.status === "active" ? "green" : r.status === "warning" ? "yellow" : "gray"}>{r.status}</Badge> },
            ]}
            rows={franchises.data || []}
            loading={false}
          />
        </Card>
      )}
    </div>
  );
}
// â”€â”€â”€ FRANCHISES PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function FranchisesPage() {
  const { hasPerm } = useAuth();
  const { toast } = useToast();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const { data, loading, refetch } = useApi(() => API.franchise.list());
  const rows = data?.data || [];

  const openCreate = () => { setForm({ name: "", city: "", address: "", phone: "", opening_date: today() }); setModal("create"); };
  const openEdit = (r) => { setForm({ ...r }); setModal("edit"); };

  const save = async () => {
    setSaving(true);
    try {
      if (modal === "create") { await API.franchise.create(form); toast("Franchise created!"); }
      else { await API.franchise.update(form.id, form); toast("Franchise updated!"); }
      setModal(null); refetch();
    } catch (e) { toast(e.message, "error"); } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this franchise?")) return;
    try { await API.franchise.delete(id); toast("Deleted"); refetch(); }
    catch (e) { toast(e.message, "error"); }
  };

  const FForm = () => (
    <>
      <Input label="Franchise Name" value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Spice Garden - Branch Name" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Input label="City" value={form.city || ""} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="Chennai" />
        <Input label="Phone" value={form.phone || ""} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="044-XXXXXXXX" />
      </div>
      <Textarea label="Address" value={form.address || ""} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Street, Area, City" />
      <Input label="Opening Date" type="date" value={form.opening_date || ""} onChange={e => setForm(f => ({ ...f, opening_date: e.target.value }))} />
      {modal === "edit" && <Select label="Status" value={form.status || "active"} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
        <option value="active">Active</option><option value="warning">Warning</option><option value="inactive">Inactive</option>
      </Select>}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
        <Btn loading={saving} onClick={save}>{modal === "create" ? "Create Franchise" : "Save Changes"}</Btn>
      </div>
    </>
  );

  return (
    <div>
      <PageHeader title="Franchises" subtitle="Manage all restaurant locations" action={hasPerm("canManageFranchises") && <Btn onClick={openCreate}>+ New Franchise</Btn>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16, marginBottom: 24 }}>
        {loading ? [1, 2, 3].map(i => <Card key={i}><div style={{ height: 120, background: C.border, borderRadius: 8, animation: "pulse 1.5s ease-in-out infinite" }} /></Card>) :
          rows.map(f => <Card key={f.id}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <div>
                <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 15, color: C.text, margin: "0 0 4px" }}>{f.name}</p>
                <p style={{ color: C.textMd, fontSize: 12, margin: 0, fontFamily: FONT_BODY }}>ðŸ“ {f.city} {f.phone && `Â· ${f.phone}`}</p>
              </div>
              <Badge color={f.status === "active" ? "green" : f.status === "warning" ? "yellow" : "gray"}>{f.status}</Badge>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
              {[[fmt(f.monthly_revenue), "Revenue", C.success], [fmt(f.monthly_expenses), "Expenses", C.danger], [fmt(f.net_profit), "Profit", f.net_profit >= 0 ? C.primary : C.danger]].map(([v, l, col]) => (
                <div key={l} style={{ textAlign: "center", padding: "8px 4px", background: C.bg, borderRadius: 8, border: `1px solid ${C.border}` }}>
                  <p style={{ fontSize: 11, color: col, fontWeight: 800, fontFamily: FONT_HEAD, margin: "0 0 2px" }}>{v}</p>
                  <p style={{ fontSize: 10, color: C.textSm, fontFamily: FONT_BODY, margin: 0 }}>{l}</p>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {hasPerm("canManageFranchises") && <>
                <Btn variant="secondary" size="sm" onClick={() => openEdit(f)} full>Edit</Btn>
                <Btn variant="danger" size="sm" onClick={() => remove(f.id)}>ðŸ—‘</Btn>
              </>}
            </div>
          </Card>)}
      </div>
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "create" ? "New Franchise" : "Edit Franchise"}><FForm /></Modal>
    </div>
  );
}

// â”€â”€â”€ EMPLOYEES PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function EmployeesPage() {
  const { user, hasPerm } = useAuth();
  const { toast } = useToast();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const { data: frData } = useApi(() => API.franchise.list());
  const { data, loading, refetch } = useApi(() => API.employee.list({ per_page: 50 }));
  const rows = (data?.data || []).filter(e => !search || e.name?.toLowerCase().includes(search.toLowerCase()) || e.email?.toLowerCase().includes(search.toLowerCase()) || e.designation?.toLowerCase().includes(search.toLowerCase()));

  const franchises = frData?.data || [];

  const openCreate = () => {
    setForm({ name: "", email: "", password: "", phone: "", franchise_id: user.franchise_id || "", designation: "Chef", salary: "", joined_date: today() });
    setModal("create");
  };
  const openEdit = (r) => { setForm({ ...r }); setModal("edit"); };

  const save = async () => {
    setSaving(true);
    try {
      if (modal === "create") { await API.employee.create(form); toast("Employee added!"); }
      else { await API.employee.update(form.id, form); toast("Employee updated!"); }
      setModal(null); refetch();
    } catch (e) { toast(e.message, "error"); } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm("Terminate this employee?")) return;
    try { await API.employee.delete(id); toast("Employee terminated"); refetch(); }
    catch (e) { toast(e.message, "error"); }
  };

  const totalPayroll = rows.filter(e => e.status === "active").reduce((s, e) => s + (e.salary || 0), 0);

  const EForm = () => (
    <>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Input label="Full Name" value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Employee Name" />
        <Input label="Email" type="email" value={form.email || ""} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="emp@spicegarden.com" />
      </div>
      {modal === "create" && <Input label="Password" type="password" value={form.password || ""} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 8 characters" />}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Input label="Phone" value={form.phone || ""} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="9XXXXXXXXX" />
        <Input label="Joined Date" type="date" value={form.joined_date || ""} onChange={e => setForm(f => ({ ...f, joined_date: e.target.value }))} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Select label="Franchise" value={form.franchise_id || ""} onChange={e => setForm(f => ({ ...f, franchise_id: e.target.value }))}>
          <option value="">Select Franchise</option>
          {franchises.map(fr => <option key={fr.id} value={fr.id}>{fr.name}</option>)}
        </Select>
        <Select label="Designation" value={form.designation || ""} onChange={e => setForm(f => ({ ...f, designation: e.target.value }))}>
          {["Chef", "Junior Chef", "Waiter", "Cashier", "Kitchen Helper", "Cleaner", "Delivery Staff", "Security"].map(d => <option key={d}>{d}</option>)}
        </Select>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Input label="Monthly Salary (â‚¹)" type="number" value={form.salary || ""} onChange={e => setForm(f => ({ ...f, salary: e.target.value }))} placeholder="25000" />
        <Input label="Bank Account" value={form.bank_account || ""} onChange={e => setForm(f => ({ ...f, bank_account: e.target.value }))} placeholder="Account Number" />
      </div>
      <Input label="IFSC Code" value={form.ifsc_code || ""} onChange={e => setForm(f => ({ ...f, ifsc_code: e.target.value }))} placeholder="SBIN0001234" />
      {modal === "edit" && <Select label="Status" value={form.status || "active"} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
        <option value="active">Active</option><option value="on_leave">On Leave</option><option value="terminated">Terminated</option>
      </Select>}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
        <Btn loading={saving} onClick={save}>{modal === "create" ? "Add Employee" : "Save Changes"}</Btn>
      </div>
    </>
  );

  return (
    <div>
      <PageHeader title="Employees" subtitle={`${rows.length} staff Â· Monthly payroll ${fmt(totalPayroll)}`}
        action={hasPerm("canManageEmployees") && <Btn onClick={openCreate}>+ Add Employee</Btn>} />
      <Card style={{ marginBottom: 16 }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, email or designation..." style={{ width: "100%", background: C.bg, border: `1px solid ${C.border}`, borderRadius: 8, padding: "10px 14px", color: C.text, fontSize: 14, fontFamily: FONT_BODY, outline: "none", boxSizing: "border-box" }} />
      </Card>
      <Card>
        <Table loading={loading} rows={rows} cols={[
          { key: "name", label: "Employee", render: r => <div><p style={{ fontWeight: 700, color: C.text, margin: "0 0 2px", fontFamily: FONT_HEAD }}>{r.name}</p><p style={{ fontSize: 12, color: C.textMd, margin: 0, fontFamily: FONT_BODY }}>{r.email}</p></div> },
          { key: "designation", label: "Role", render: r => <Badge color="blue">{r.designation}</Badge> },
          { key: "franchise_name", label: "Franchise", render: r => <span style={{ color: C.textMd, fontSize: 13 }}>{r.franchise_name}</span> },
          { key: "salary", label: "Salary", render: r => <span style={{ fontWeight: 700, color: C.text }}>{fmt(r.salary)}</span> },
          {
            key: "attendance_pct", label: "Attendance", render: r => <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 60, height: 5, background: C.border, borderRadius: 3 }}><div style={{ width: `${r.attendance_pct || 0}%`, height: "100%", background: (r.attendance_pct || 0) >= 85 ? C.success : C.warning, borderRadius: 3 }} /></div>
              <span style={{ fontSize: 12, color: C.textMd }}>{r.attendance_pct || 0}%</span>
            </div>
          },
          { key: "status", label: "Status", render: r => <Badge color={r.status === "active" ? "green" : r.status === "on_leave" ? "yellow" : "gray"}>{r.status}</Badge> },
          {
            key: "actions", label: "", render: r => <div style={{ display: "flex", gap: 6 }}>
              <Btn variant="secondary" size="sm" onClick={() => openEdit(r)}>Edit</Btn>
              {hasPerm("canManageEmployees") && <Btn variant="danger" size="sm" onClick={() => remove(r.id)}>âœ•</Btn>}
            </div>
          },
        ]} />
      </Card>
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "create" ? "Add Employee" : "Edit Employee"} width={640}><EForm /></Modal>
    </div>
  );
}

// â”€â”€â”€ ATTENDANCE PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function AttendancePage() {
  const { user, hasPerm } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState("today");
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ employee_id: "", date: today(), status: "present", check_in: "09:00", check_out: "18:00", notes: "" });
  const [saving, setSaving] = useState(false);
  const [editId, setEditId] = useState(null);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const { data: empData } = useApi(() => API.employee.list({ per_page: 100 }));
  const employees = empData?.data || [];

  const { data: todayData, loading: tLoading, refetch: rToday } = useApi(() => API.attendance.today());
  const { data: summaryData, loading: sLoading, refetch: rSummary } = useApi(
    () => API.attendance.summary({ month, year }), [month, year]
  );

  const openMark = (emp) => {
    setForm({ employee_id: emp?.id || "", date: today(), status: "present", check_in: "09:00", check_out: "18:00", notes: "" });
    setEditId(null); setModal(true);
  };
  const openEdit = (rec) => {
    setForm({ ...rec, date: rec.date?.split("T")[0] || today() });
    setEditId(rec.id); setModal(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      if (editId) { await API.attendance.update(editId, form); toast("Attendance updated"); }
      else { await API.attendance.create(form); toast("Attendance marked"); }
      setModal(false); rToday(); rSummary();
    } catch (e) { toast(e.message, "error"); } finally { setSaving(false); }
  };

  const remove = async (id) => {
    try { await API.attendance.delete(id); toast("Deleted"); rToday(); rSummary(); }
    catch (e) { toast(e.message, "error"); }
  };

  const todayRows = todayData?.data || [];
  const summary = summaryData?.data || [];

  const STATUS_COLOR = { present: "green", absent: "red", half_day: "yellow", on_leave: "blue" };

  return (
    <div>
      <PageHeader title="Attendance" subtitle="Track daily staff attendance" action={hasPerm("canMarkAttendance") && <Btn onClick={() => openMark(null)}>+ Mark Attendance</Btn>} />
      <Tabs tabs={[{ id: "today", label: "Today's Attendance" }, { id: "summary", label: `Monthly Summary â€” ${MONTHS[month - 1]} ${year}` }]} active={tab} onChange={setTab} />

      {tab === "today" && (
        <Card>
          {tLoading ? <Spinner /> : <>
            <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
              {[["Present", todayRows.filter(r => r.status === "present").length, C.success], ["Absent", todayRows.filter(r => r.status === "absent").length, C.danger], ["Half Day", todayRows.filter(r => r.status === "half_day").length, C.warning], ["On Leave", todayRows.filter(r => r.status === "on_leave").length, C.info]].map(([l, v, col]) => (
                <div key={l} style={{ flex: 1, minWidth: 80, padding: "12px 16px", background: col + "15", borderRadius: 10, border: `1px solid ${col}30`, textAlign: "center" }}>
                  <p style={{ fontSize: 22, fontWeight: 900, color: col, fontFamily: FONT_HEAD, margin: "0 0 2px" }}>{v}</p>
                  <p style={{ fontSize: 11, color: C.textMd, fontFamily: FONT_HEAD, fontWeight: 700, margin: 0 }}>{l}</p>
                </div>
              ))}
            </div>
            <Table rows={todayRows} loading={false} cols={[
              { key: "employee", label: "Employee", render: r => <span style={{ fontWeight: 600, color: C.text }}>{r.employee?.user?.name || "â€”"}</span> },
              { key: "status", label: "Status", render: r => <Badge color={STATUS_COLOR[r.status] || "gray"}>{r.status?.replace("_", " ")}</Badge> },
              { key: "check_in", label: "Check In", render: r => <span style={{ color: C.textMd }}>{r.check_in || "â€”"}</span> },
              { key: "check_out", label: "Check Out", render: r => <span style={{ color: C.textMd }}>{r.check_out || "â€”"}</span> },
              { key: "notes", label: "Notes", render: r => <span style={{ color: C.textSm, fontSize: 12 }}>{r.notes || "â€”"}</span> },
              {
                key: "actions", label: "", render: r => hasPerm("canMarkAttendance") && <div style={{ display: "flex", gap: 6 }}>
                  <Btn variant="secondary" size="sm" onClick={() => openEdit(r)}>Edit</Btn>
                  <Btn variant="danger" size="sm" onClick={() => remove(r.id)}>âœ•</Btn>
                </div>
              },
            ]} />
          </>}
        </Card>
      )}

      {tab === "summary" && (
        <>
          <div style={{ display: "flex", gap: 10, marginBottom: 16, alignItems: "center" }}>
            <Select value={month} onChange={e => setMonth(Number(e.target.value))} style={{ width: 120 }}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
            </Select>
            <Select value={year} onChange={e => setYear(Number(e.target.value))} style={{ width: 100 }}>
              {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
            </Select>
          </div>
          <Card>
            {sLoading ? <Spinner /> : <Table rows={summary} loading={false} cols={[
              { key: "name", label: "Employee", render: r => <div><p style={{ fontWeight: 700, color: C.text, margin: "0 0 2px", fontFamily: FONT_HEAD }}>{r.name}</p><p style={{ fontSize: 12, color: C.textMd, margin: 0 }}>{r.franchise}</p></div> },
              { key: "present_days", label: "Present", render: r => <span style={{ color: C.success, fontWeight: 700 }}>{r.present_days}</span> },
              { key: "absent_days", label: "Absent", render: r => <span style={{ color: C.danger }}>{r.absent_days}</span> },
              { key: "half_days", label: "Half Day", render: r => <span style={{ color: C.warning }}>{r.half_days}</span> },
              { key: "leave_days", label: "Leave", render: r => <span style={{ color: C.info }}>{r.leave_days}</span> },
              { key: "total_days", label: "Total Days", render: r => <span style={{ color: C.textMd }}>{r.total_days}</span> },
              {
                key: "attendance_pct", label: "Attendance %", render: r => <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 70, height: 5, background: C.border, borderRadius: 3 }}><div style={{ width: `${r.pct || 0}%`, height: "100%", background: r.pct >= 80 ? C.success : C.warning, borderRadius: 3 }} /></div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: r.pct >= 80 ? C.success : C.warning }}>{r.pct}%</span>
                </div>
              },
            ]} />}
          </Card>
        </>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editId ? "Edit Attendance" : "Mark Attendance"}>
        <Select label="Employee" value={form.employee_id || ""} onChange={e => setForm(f => ({ ...f, employee_id: e.target.value }))}>
          <option value="">Select Employee</option>
          {employees.map(e => <option key={e.id} value={e.id}>{e.name} â€” {e.franchise_name}</option>)}
        </Select>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input label="Date" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
          <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
            <option value="present">Present</option><option value="absent">Absent</option>
            <option value="half_day">Half Day</option><option value="on_leave">On Leave</option>
          </Select>
        </div>
        {form.status === "present" && <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input label="Check In" type="time" value={form.check_in || ""} onChange={e => setForm(f => ({ ...f, check_in: e.target.value }))} />
          <Input label="Check Out" type="time" value={form.check_out || ""} onChange={e => setForm(f => ({ ...f, check_out: e.target.value }))} />
        </div>}
        <Textarea label="Notes (optional)" value={form.notes || ""} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
          <Btn loading={saving} onClick={save}>Save Attendance</Btn>
        </div>
      </Modal>
    </div>
  );
}

// â”€â”€â”€ INVENTORY PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function InventoryPage() {
  const { user, hasPerm } = useAuth();
  const { toast } = useToast();
  const [modal, setModal] = useState(null);
  const [stockModal, setStockModal] = useState(null);
  const [form, setForm] = useState({});
  const [stockForm, setStockForm] = useState({ type: "purchase", quantity: "", unit_cost: "", notes: "" });
  const [saving, setSaving] = useState(false);

  const { data: frData } = useApi(() => API.franchise.list());
  const { data, loading, refetch } = useApi(() => API.inventory.list({ per_page: 100 }));
  const items = data?.data || [];
  const lowStockCount = items.filter(i => i.is_low_stock).length;
  const totalValue = items.reduce((s, i) => s + (i.total_value || 0), 0);
  const franchises = frData?.data || [];

  const openCreate = () => {
    setForm({
      name: "",
      category: "Protein",
      unit: "kg",
      current_stock: "",
      min_stock_level: "",
      unit_cost: "",
      franchise_id: user.franchise_id || "",
    });
    setModal("create");
  };

  const openEdit = (r) => {
    setForm({ ...r });
    setModal("edit");
  };

  const openStock = (r) => {
    setStockModal(r);
    setStockForm({ type: "purchase", quantity: "", unit_cost: r.unit_cost, notes: "" });
  };

  const save = async () => {
    setSaving(true);
    try {
      if (modal === "create") {
        await API.inventory.create(form);
        toast("Item added!");
      } else {
        await API.inventory.update(form.id, form);
        toast("Item updated!");
      }
      setModal(null);
      refetch();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const saveStock = async () => {
    setSaving(true);
    try {
      await API.inventory.stock(stockModal.id, stockForm);
      toast(`Stock ${stockForm.type === "purchase" ? "added" : "updated"}!`);
      setStockModal(null);
      refetch();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Remove item?")) return;
    try {
      await API.inventory.delete(id);
      toast("Item removed");
      refetch();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const CAT_COLORS = {
    Protein: C.danger,
    Vegetable: C.success,
    Grain: C.accent,
    Spice: C.warning,
    Dairy: C.info,
    Oil: C.gold,
    Beverage: C.purple,
    Other: C.textMd,
  };

  return (
    <div>
      <PageHeader
        title="Inventory"
        subtitle="Stock management across all franchises"
        action={hasPerm("canManageInventory") && <Btn onClick={openCreate}>+ Add Item</Btn>}
      />

      {lowStockCount > 0 && (
        <div
          style={{
            background: C.warning + "15",
            border: `1px solid ${C.warning}40`,
            borderRadius: 10,
            padding: "12px 18px",
            marginBottom: 20,
            color: C.warning,
            fontSize: 14,
            fontFamily: FONT_BODY,
            fontWeight: 600,
          }}
        >
          ⚠️ {lowStockCount} item(s) below minimum stock level — reorder required!
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 20 }}>
        <StatCard label="Total Items" value={items.length} icon="📦" color={C.info} />
        <StatCard label="Low Stock" value={lowStockCount} icon="⚠️" color={C.warning} />
        <StatCard label="Total Value" value={fmt(totalValue)} icon="💰" color={C.primary} />
        <StatCard label="Categories" value={new Set(items.map(i => i.category)).size} icon="📁" color={C.purple} />
      </div>

      <Card>
        {loading ? (
          <Spinner />
        ) : (
          <Table
            rows={items}
            loading={false}
            cols={[
              {
                key: "name",
                label: "Item",
                render: (r) => (
                  <div>
                    <p style={{ fontWeight: 700, color: C.text, margin: "0 0 2px", fontFamily: FONT_HEAD }}>
                      {r.name}
                    </p>
                    <span
                      style={{
                        fontSize: 11,
                        color: CAT_COLORS[r.category] || C.textMd,
                        fontWeight: 700,
                        background: (CAT_COLORS[r.category] || C.textMd) + "15",
                        padding: "1px 6px",
                        borderRadius: 4,
                        fontFamily: FONT_HEAD,
                      }}
                    >
                      {r.category}
                    </span>
                  </div>
                ),
              },
              {
                key: "franchise_name",
                label: "Franchise",
                render: (r) => <span style={{ fontSize: 13, color: C.textMd }}>{r.franchise_name}</span>,
              },
              {
                key: "current_stock",
                label: "In Stock",
                render: (r) => (
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontWeight: 700, color: r.is_low_stock ? C.danger : C.success }}>
                      {r.current_stock} {r.unit}
                    </span>
                    <div style={{ width: 50, height: 4, background: C.border, borderRadius: 2 }}>
                      <div
                        style={{
                          width: `${r.stock_percent || 0}%`,
                          height: "100%",
                          background: r.is_low_stock ? C.danger : C.success,
                          borderRadius: 2,
                        }}
                      />
                    </div>
                  </div>
                ),
              },
              {
                key: "min_stock_level",
                label: "Min Level",
                render: (r) => (
                  <span style={{ color: C.textMd }}>
                    {r.min_stock_level} {r.unit}
                  </span>
                ),
              },
              {
                key: "unit_cost",
                label: "Unit Cost",
                render: (r) => <span style={{ color: C.text }}>₹{r.unit_cost}/{r.unit}</span>,
              },
              {
                key: "total_value",
                label: "Total Value",
                render: (r) => <span style={{ fontWeight: 700, color: C.text }}>{fmt(r.total_value)}</span>,
              },
              {
                key: "status",
                label: "Status",
                render: (r) => (
                  <Badge color={r.is_low_stock ? "red" : "green"}>
                    {r.is_low_stock ? "Low Stock" : "OK"}
                  </Badge>
                ),
              },
              {
                key: "actions",
                label: "",
                render: (r) => (
                  <div style={{ display: "flex", gap: 6 }}>
                    <Btn variant={r.is_low_stock ? "primary" : "secondary"} size="sm" onClick={() => openStock(r)}>
                      Stock
                    </Btn>
                    <Btn variant="secondary" size="sm" onClick={() => openEdit(r)}>
                      Edit
                    </Btn>
                    {hasPerm("canManageInventory") && (
                      <Btn variant="danger" size="sm" onClick={() => remove(r.id)}>
                        ✕
                      </Btn>
                    )}
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "create" ? "Add Inventory Item" : "Edit Item"}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input label="Item Name" value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Chicken" />
          <Select label="Category" value={form.category || "Protein"} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
            {["Protein", "Vegetable", "Grain", "Spice", "Dairy", "Oil", "Beverage", "Packaging", "Other"].map(c => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </div>

        <Select label="Franchise" value={form.franchise_id || ""} onChange={e => setForm(f => ({ ...f, franchise_id: e.target.value }))}>
          <option value="">Select Franchise</option>
          {franchises.map(fr => (
            <option key={fr.id} value={fr.id}>
              {fr.name}
            </option>
          ))}
        </Select>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
          <Input label="Current Stock" type="number" value={form.current_stock || ""} onChange={e => setForm(f => ({ ...f, current_stock: e.target.value }))} />
          <Input label="Min Stock Level" type="number" value={form.min_stock_level || ""} onChange={e => setForm(f => ({ ...f, min_stock_level: e.target.value }))} />
          <Select label="Unit" value={form.unit || "kg"} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}>
            {["kg", "g", "L", "ml", "pcs", "box", "bag"].map(u => (
              <option key={u}>{u}</option>
            ))}
          </Select>
        </div>

        <Input label="Unit Cost (₹)" type="number" value={form.unit_cost || ""} onChange={e => setForm(f => ({ ...f, unit_cost: e.target.value }))} placeholder="Cost per unit" />

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
          <Btn loading={saving} onClick={save}>Save Item</Btn>
        </div>
      </Modal>

      <Modal open={!!stockModal} onClose={() => setStockModal(null)} title={`Update Stock — ${stockModal?.name}`}>
        <div style={{ padding: "12px 16px", background: C.bg, borderRadius: 8, border: `1px solid ${C.border}`, marginBottom: 16 }}>
          <p style={{ margin: 0, fontSize: 13, color: C.textMd, fontFamily: FONT_BODY }}>
            Current stock: <strong style={{ color: stockModal?.is_low_stock ? C.danger : C.success }}>{stockModal?.current_stock} {stockModal?.unit}</strong> · Min level: {stockModal?.min_stock_level} {stockModal?.unit}
          </p>
        </div>

        <Select label="Movement Type" value={stockForm.type} onChange={e => setStockForm(f => ({ ...f, type: e.target.value }))}>
          <option value="purchase">Purchase (Add Stock)</option>
          <option value="usage">Usage (Deduct)</option>
          <option value="waste">Waste (Deduct)</option>
          <option value="adjustment">Adjustment (Add)</option>
        </Select>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input label={`Quantity (${stockModal?.unit})`} type="number" value={stockForm.quantity} onChange={e => setStockForm(f => ({ ...f, quantity: e.target.value }))} placeholder="0" />
          <Input label="Unit Cost (₹)" type="number" value={stockForm.unit_cost} onChange={e => setStockForm(f => ({ ...f, unit_cost: e.target.value }))} />
        </div>

        <Textarea label="Notes" value={stockForm.notes} onChange={e => setStockForm(f => ({ ...f, notes: e.target.value }))} placeholder="Reason for stock update..." />

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Btn variant="secondary" onClick={() => setStockModal(null)}>Cancel</Btn>
          <Btn loading={saving} onClick={saveStock}>Update Stock</Btn>
        </div>
      </Modal>
    </div>
  );
}

function ExpensesPage() {
  const { user, hasPerm } = useAuth();
  const { toast } = useToast();
  const [modal, setModal] = useState(null);
  const [rejectModal, setRM] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [rejReason, setRejR] = useState("");
  const [filter, setFilter] = useState({
    status: "",
    category: "",
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });

  const { data: frData } = useApi(() => API.franchise.list());
  const { data, loading, refetch } = useApi(
    () => API.expense.list({ ...filter, per_page: 50 }),
    [filter.status, filter.category, filter.month, filter.year]
  );

  const rows = data?.data || [];
  const totalAmt = rows.reduce((s, e) => s + (e.amount || 0), 0);
  const pendingAmt = rows
    .filter((e) => e.status === "pending")
    .reduce((s, e) => s + (e.amount || 0), 0);
  const franchises = frData?.data || [];

  const CATS = [
    "Ingredients",
    "Salary",
    "Utilities",
    "Maintenance",
    "Marketing",
    "Rent",
    "Equipment",
    "Miscellaneous",
  ];

  const openCreate = () => {
    setForm({
      franchise_id: user.franchise_id || "",
      category: "Ingredients",
      description: "",
      amount: "",
      expense_date: today(),
    });
    setModal("create");
  };

  const openEdit = (r) => {
    setForm({ ...r });
    setModal("edit");
  };

  const save = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v != null && fd.append(k, v));

      if (modal === "create") {
        await API.expense.create(fd);
        toast("Expense submitted for approval");
      } else {
        await API.expense.update(form.id, fd);
        toast("Expense updated");
      }

      setModal(null);
      refetch();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const approve = async (id) => {
    try {
      await API.expense.approve(id);
      toast("Expense approved ✓");
      refetch();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const reject = async () => {
    if (!rejReason) {
      toast("Reason required", "error");
      return;
    }

    setSaving(true);
    try {
      await API.expense.reject(rejectModal.id, rejReason);
      toast("Expense rejected");
      setRM(null);
      setRejR("");
      refetch();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete expense?")) return;
    try {
      await API.expense.delete(id);
      toast("Deleted");
      refetch();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const EForm = () => (
    <>
      <Select
        label="Franchise"
        value={form.franchise_id || ""}
        onChange={(e) => setForm((f) => ({ ...f, franchise_id: e.target.value }))}
      >
        <option value="">Select Franchise</option>
        {franchises.map((fr) => (
          <option key={fr.id} value={fr.id}>
            {fr.name}
          </option>
        ))}
      </Select>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <Select
          label="Category"
          value={form.category || ""}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
        >
          {CATS.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>

        <Input
          label="Amount (₹)"
          type="number"
          value={form.amount || ""}
          onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
          placeholder="0.00"
        />
      </div>

      <Textarea
        label="Description"
        value={form.description || ""}
        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        placeholder="Describe this expense..."
      />

      <Input
        label="Expense Date"
        type="date"
        value={form.expense_date || ""}
        onChange={(e) => setForm((f) => ({ ...f, expense_date: e.target.value }))}
      />

      <div style={{ marginBottom: 16 }}>
        <label
          style={{
            display: "block",
            fontSize: 12,
            fontWeight: 700,
            color: C.textMd,
            fontFamily: FONT_HEAD,
            letterSpacing: 0.5,
            textTransform: "uppercase",
            marginBottom: 6,
          }}
        >
          Receipt (optional)
        </label>
        <input
          type="file"
          accept="image/*,.pdf"
          onChange={(e) => setForm((f) => ({ ...f, receipt: e.target.files?.[0] || null }))}
          style={{ color: C.textMd, fontSize: 13, fontFamily: FONT_BODY }}
        />
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="secondary" onClick={() => setModal(null)}>
          Cancel
        </Btn>
        <Btn loading={saving} onClick={save}>
          {modal === "create" ? "Submit Expense" : "Save Changes"}
        </Btn>
      </div>
    </>
  );

  const CAT_COLOR = {
    Ingredients: "green",
    Salary: "blue",
    Utilities: "gray",
    Maintenance: "yellow",
    Marketing: "purple",
    Rent: "red",
    Equipment: "gold",
    Miscellaneous: "gray",
  };

  return (
    <div>
      <PageHeader
        title="Expenses"
        subtitle="Track and approve operational expenses"
        action={<Btn onClick={openCreate}>+ Add Expense</Btn>}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 16,
          marginBottom: 20,
        }}
      >
        <StatCard label="Total Expenses" value={fmt(totalAmt)} icon="💸" color={C.danger} />
        <StatCard label="Pending Approval" value={fmt(pendingAmt)} icon="⏳" color={C.warning} />
        <StatCard
          label="Approved"
          value={fmt(totalAmt - pendingAmt)}
          icon="✅"
          color={C.success}
        />
        <StatCard
          label="Pending Count"
          value={rows.filter((e) => e.status === "pending").length}
          icon="📋"
          color={C.info}
        />
      </div>

      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: 1, minWidth: 140 }}>
            <Select
              label="Status"
              value={filter.status}
              onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </Select>
          </div>

          <div style={{ flex: 1, minWidth: 140 }}>
            <Select
              label="Category"
              value={filter.category}
              onChange={(e) => setFilter((f) => ({ ...f, category: e.target.value }))}
            >
              <option value="">All Categories</option>
              {CATS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </div>

          <div style={{ flex: 1, minWidth: 120 }}>
            <Select
              label="Month"
              value={filter.month}
              onChange={(e) => setFilter((f) => ({ ...f, month: e.target.value }))}
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i + 1}>
                  {m}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      <Card>
        <Table
          loading={loading}
          rows={rows}
          cols={[
            {
              key: "description",
              label: "Description",
              wrap: true,
              render: (r) => (
                <div style={{ maxWidth: 200 }}>
                  <p
                    style={{
                      fontWeight: 600,
                      color: C.text,
                      margin: "0 0 3px",
                      fontFamily: FONT_HEAD,
                      fontSize: 13,
                    }}
                  >
                    {r.description}
                  </p>
                  <p style={{ fontSize: 11, color: C.textMd, margin: 0 }}>{r.franchise_name}</p>
                </div>
              ),
            },
            {
              key: "category",
              label: "Category",
              render: (r) => (
                <Badge color={CAT_COLOR[r.category] || "gray"}>{r.category}</Badge>
              ),
            },
            {
              key: "amount",
              label: "Amount",
              render: (r) => (
                <span style={{ fontWeight: 800, color: C.text, fontFamily: FONT_HEAD }}>
                  {fmt(r.amount)}
                </span>
              ),
            },
            {
              key: "expense_date",
              label: "Date",
              render: (r) => (
                <span style={{ color: C.textMd, fontSize: 13 }}>{r.expense_date}</span>
              ),
            },
            {
              key: "created_by",
              label: "Submitted By",
              render: (r) => (
                <span style={{ fontSize: 13, color: C.textMd }}>{r.created_by}</span>
              ),
            },
            {
              key: "status",
              label: "Status",
              render: (r) => (
                <div>
                  <Badge
                    color={
                      r.status === "approved"
                        ? "green"
                        : r.status === "rejected"
                        ? "red"
                        : "yellow"
                    }
                  >
                    {r.status}
                  </Badge>
                  {r.status === "approved" && r.approved_by && (
                    <p style={{ fontSize: 10, color: C.textSm, margin: "3px 0 0" }}>
                      by {r.approved_by}
                    </p>
                  )}
                  {r.status === "rejected" && r.rejection_reason && (
                    <p
                      style={{
                        fontSize: 10,
                        color: C.danger,
                        margin: "3px 0 0",
                        maxWidth: 140,
                      }}
                    >
                      {r.rejection_reason}
                    </p>
                  )}
                </div>
              ),
            },
            {
              key: "actions",
              label: "",
              render: (r) => (
                <div style={{ display: "flex", gap: 6 }}>
                  {r.status === "pending" && hasPerm("canApproveExpenses") && (
                    <>
                      <Btn variant="success" size="sm" onClick={() => approve(r.id)}>
                        ✓ Approve
                      </Btn>
                      <Btn
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          setRM(r);
                          setRejR("");
                        }}
                      >
                        ✕ Reject
                      </Btn>
                    </>
                  )}

                  {r.status === "pending" && (
                    <Btn variant="secondary" size="sm" onClick={() => openEdit(r)}>
                      Edit
                    </Btn>
                  )}

                  {hasPerm("canApproveExpenses") && (
                    <Btn variant="danger" size="sm" onClick={() => remove(r.id)}>
                      🗑
                    </Btn>
                  )}
                </div>
              ),
            },
          ]}
        />
      </Card>

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal === "create" ? "Add Expense" : "Edit Expense"}
        width={600}
      >
        <EForm />
      </Modal>

      <Modal open={!!rejectModal} onClose={() => setRM(null)} title="Reject Expense">
        <p style={{ color: C.textMd, fontFamily: FONT_BODY, marginBottom: 16 }}>
          Rejecting: <strong style={{ color: C.text }}>{rejectModal?.description}</strong> (
          {fmt(rejectModal?.amount)})
        </p>

        <Textarea
          label="Rejection Reason *"
          value={rejReason}
          onChange={(e) => setRejR(e.target.value)}
          placeholder="Explain why this expense is rejected..."
        />

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Btn variant="secondary" onClick={() => setRM(null)}>
            Cancel
          </Btn>
          <Btn variant="danger" loading={saving} onClick={reject}>
            Reject Expense
          </Btn>
        </div>
      </Modal>
    </div>
  );
}

// â”€â”€â”€ SALARY PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function SalaryPage() {
  const { user, hasPerm } = useAuth();
  const { toast } = useToast();
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const { data: frData } = useApi(() => API.franchise.list());
  const { data: empData } = useApi(() => API.employee.list({ per_page: 100 }));
  const { data, loading, refetch } = useApi(
    () => API.salary.list({ month, year, per_page: 100 }),
    [month, year]
  );

  const rows = data?.data || [];
  const franchises = frData?.data || [];
  const employees = empData?.data || [];
  const totalPaid = rows
    .filter((r) => r.status === "paid")
    .reduce((s, r) => s + (r.net_salary || 0), 0);
  const totalPend = rows
    .filter((r) => r.status === "pending")
    .reduce((s, r) => s + (r.net_salary || 0), 0);

  const generate = async () => {
    if (!form.franchise_id) {
      toast("Select a franchise", "error");
      return;
    }

    setSaving(true);
    try {
      const d = await API.salary.generate({
        franchise_id: form.franchise_id,
        month,
        year,
      });
      toast(`Generated ${d.created_count} salary records`);
      setModal(null);
      refetch();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const markPaid = async (id) => {
    try {
      await API.salary.markPaid(id, "bank_transfer");
      toast("Marked as paid");
      refetch();
    } catch (e) {
      toast(e.message, "error");
    }
  };

  const bulkPay = async () => {
    if (!selected.length) {
      toast("Select records first", "error");
      return;
    }

    setSaving(true);
    try {
      await API.salary.bulk(selected, "bank_transfer");
      toast(`${selected.length} records paid`);
      setSelected([]);
      refetch();
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  };

  const toggle = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const pendingRows = rows.filter((r) => r.status === "pending");
  const allPendingSelected =
    pendingRows.length > 0 && selected.length === pendingRows.length;

  return (
    <div>
      <PageHeader
        title="Salary Management"
        subtitle={`${MONTHS[month - 1]} ${year} payroll`}
        action={
          <div style={{ display: "flex", gap: 10 }}>
            {selected.length > 0 && (
              <Btn variant="success" loading={saving} onClick={bulkPay}>
                Pay {selected.length} Selected
              </Btn>
            )}
            {hasPerm("canManageSalary") && (
              <Btn
                onClick={() => {
                  setForm({ franchise_id: user.franchise_id || "" });
                  setModal("generate");
                }}
              >
                Generate Salaries
              </Btn>
            )}
          </div>
        }
      />

      <div style={{ display: "flex", gap: 10, marginBottom: 20, alignItems: "center" }}>
        <Select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          style={{ width: 130 }}
        >
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1}>
              {m}
            </option>
          ))}
        </Select>

        <Select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          style={{ width: 100 }}
        >
          {[2024, 2025, 2026].map((y) => (
            <option key={y}>{y}</option>
          ))}
        </Select>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginBottom: 20,
        }}
      >
        <StatCard label="Total Payroll" value={fmt(totalPaid + totalPend)} icon="💼" color={C.primary} />
        <StatCard
          label="Paid"
          value={fmt(totalPaid)}
          icon="✅"
          color={C.success}
          sub={`${rows.filter((r) => r.status === "paid").length} employees`}
        />
        <StatCard
          label="Pending"
          value={fmt(totalPend)}
          icon="⏳"
          color={C.warning}
          sub={`${rows.filter((r) => r.status === "pending").length} employees`}
        />
      </div>

      <Card>
        {pendingRows.length > 0 && hasPerm("canManageSalary") && (
          <div style={{ marginBottom: 16, display: "flex", gap: 10, alignItems: "center" }}>
            <input
              type="checkbox"
              onChange={(e) =>
                setSelected(e.target.checked ? pendingRows.map((r) => r.id) : [])
              }
              checked={allPendingSelected}
              style={{ width: 16, height: 16, cursor: "pointer" }}
            />
            <span style={{ fontSize: 13, color: C.textMd, fontFamily: FONT_BODY }}>
              Select all pending
            </span>
          </div>
        )}

        <Table
          loading={loading}
          rows={rows}
          cols={[
            {
              key: "select",
              label: "",
              render: (r) =>
                r.status === "pending" && hasPerm("canManageSalary") ? (
                  <input
                    type="checkbox"
                    checked={selected.includes(r.id)}
                    onChange={() => toggle(r.id)}
                    style={{ width: 16, height: 16, cursor: "pointer" }}
                  />
                ) : null,
            },
            {
              key: "employee",
              label: "Employee",
              render: (r) => (
                <div>
                  <p
                    style={{
                      fontWeight: 700,
                      color: C.text,
                      margin: "0 0 2px",
                      fontFamily: FONT_HEAD,
                    }}
                  >
                    {r.employee?.user?.name || "—"}
                  </p>
                  <p style={{ fontSize: 12, color: C.textMd, margin: 0 }}>
                    {r.employee?.designation}
                  </p>
                </div>
              ),
            },
            {
              key: "franchise",
              label: "Franchise",
              render: (r) => (
                <span style={{ fontSize: 13, color: C.textMd }}>{r.franchise?.name}</span>
              ),
            },
            {
              key: "base_salary",
              label: "Base",
              render: (r) => fmt(r.base_salary),
            },
            {
              key: "bonus",
              label: "Bonus",
              render: (r) =>
                r.bonus > 0 ? (
                  <span style={{ color: C.success }}>+{fmt(r.bonus)}</span>
                ) : (
                  <span style={{ color: C.textSm }}>—</span>
                ),
            },
            {
              key: "deductions",
              label: "Deductions",
              render: (r) =>
                r.deductions > 0 ? (
                  <span style={{ color: C.danger }}>-{fmt(r.deductions)}</span>
                ) : (
                  <span style={{ color: C.textSm }}>—</span>
                ),
            },
            {
              key: "net_salary",
              label: "Net Salary",
              render: (r) => (
                <span style={{ fontWeight: 800, color: C.text, fontFamily: FONT_HEAD }}>
                  {fmt(r.net_salary)}
                </span>
              ),
            },
            {
              key: "status",
              label: "Status",
              render: (r) => (
                <div>
                  <Badge color={r.status === "paid" ? "green" : "yellow"}>{r.status}</Badge>
                  {r.paid_on && (
                    <p style={{ fontSize: 10, color: C.textSm, margin: "2px 0 0" }}>
                      Paid {r.paid_on}
                    </p>
                  )}
                </div>
              ),
            },
            {
              key: "actions",
              label: "",
              render: (r) =>
                hasPerm("canManageSalary") &&
                r.status === "pending" && (
                  <Btn variant="success" size="sm" onClick={() => markPaid(r.id)}>
                    Mark Paid
                  </Btn>
                ),
            },
          ]}
          empty="No salary records. Generate salaries first."
        />
      </Card>

      <Modal
        open={modal === "generate"}
        onClose={() => setModal(null)}
        title="Generate Monthly Salaries"
      >
        <p style={{ color: C.textMd, fontFamily: FONT_BODY, marginBottom: 16 }}>
          This will create salary records for all active employees in the selected franchise for{" "}
          {MONTHS[month - 1]} {year}.
        </p>

        <Select
          label="Franchise"
          value={form.franchise_id || ""}
          onChange={(e) => setForm((f) => ({ ...f, franchise_id: e.target.value }))}
        >
          <option value="">Select Franchise</option>
          {franchises.map((fr) => (
            <option key={fr.id} value={fr.id}>
              {fr.name}
            </option>
          ))}
        </Select>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <Btn variant="secondary" onClick={() => setModal(null)}>
            Cancel
          </Btn>
          <Btn loading={saving} onClick={generate}>
            Generate
          </Btn>
        </div>
      </Modal>
    </div>
  );
}

  
// â”€â”€â”€ DAILY SALES PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function SalesPage() {
  const { user, hasPerm } = useAuth();
  const { toast } = useToast();
  const [modal, setModal] = useState(null);
  const [form, setForm]   = useState({});
  const [saving, setSaving] = useState(false);
  const [month, setMonth]   = useState(new Date().getMonth() + 1);
  const [year, setYear]     = useState(new Date().getFullYear());

  const { data: frData } = useApi(() => API.franchise.list());
  const { data, loading, refetch } = useApi(
    () => API.sales.list({ month, year, per_page: 60 }), [month, year]
  );
  const rows       = data?.data || [];
  const franchises = frData?.data || [];
  const totalRev   = rows.reduce((s, r) => s + (r.total_sales || 0), 0);

  const openCreate = () => { setForm({ franchise_id: user.franchise_id || "", sale_date: today(), cash_sales: "", upi_sales: "", card_sales: "", covers_count: "" }); setModal("create"); };
  const openEdit   = (r) => { setForm({ ...r }); setModal("edit"); };

  const save = async () => {
    setSaving(true);
    try {
      if (modal === "create") { await API.sales.create(form); toast("Sale recorded!"); }
      else { await API.sales.update(form.id, form); toast("Sale updated!"); }
      setModal(null); refetch();
    } catch (e) { toast(e.message, "error"); } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this sale record?")) return;
    try { await API.sales.delete(id); toast("Deleted"); refetch(); }
    catch (e) { toast(e.message, "error"); }
  };

  const SForm = () => <>
    <Select label="Franchise" value={form.franchise_id || ""} onChange={e => setForm(f => ({ ...f, franchise_id: e.target.value }))}>
      <option value="">Select Franchise</option>
      {franchises.map(fr => <option key={fr.id} value={fr.id}>{fr.name}</option>)}
    </Select>
    <Input label="Date" type="date" value={form.sale_date || ""} onChange={e => setForm(f => ({ ...f, sale_date: e.target.value }))} />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
      <Input label="Cash Sales (â‚¹)" type="number" value={form.cash_sales || ""} onChange={e => setForm(f => ({ ...f, cash_sales: e.target.value }))} placeholder="0" />
      <Input label="UPI Sales (â‚¹)"  type="number" value={form.upi_sales  || ""} onChange={e => setForm(f => ({ ...f, upi_sales: e.target.value }))} placeholder="0" />
      <Input label="Card Sales (â‚¹)" type="number" value={form.card_sales || ""} onChange={e => setForm(f => ({ ...f, card_sales: e.target.value }))} placeholder="0" />
    </div>
    <div style={{ padding: "12px 16px", background: C.bg, borderRadius: 8, border: `1px solid ${C.border}`, marginBottom: 16 }}>
      <p style={{ fontSize: 13, color: C.textMd, margin: 0, fontFamily: FONT_BODY }}>Total: <strong style={{ color: C.success, fontSize: 18, fontFamily: FONT_HEAD }}>{fmt(Number(form.cash_sales || 0) + Number(form.upi_sales || 0) + Number(form.card_sales || 0))}</strong></p>
    </div>
    <Input label="Covers Count (customers)" type="number" value={form.covers_count || ""} onChange={e => setForm(f => ({ ...f, covers_count: e.target.value }))} />
    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
      <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
      <Btn loading={saving} onClick={save}>{modal === "create" ? "Record Sale" : "Save Changes"}</Btn>
    </div>
  </>;

  return (
    <div>
      <PageHeader title="Daily Sales" subtitle={`Revenue tracker Â· ${MONTHS[month - 1]} ${year}`}
        action={<div style={{ display: "flex", gap: 10 }}>
          <Select value={month} onChange={e => setMonth(Number(e.target.value))} style={{ width: 120 }}>
            {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
          </Select>
          {hasPerm("canRecordSales") && <Btn onClick={openCreate}>+ Record Sale</Btn>}
        </div>} />

      <StatCard label={`Total Revenue â€” ${MONTHS[month - 1]}`} value={fmt(totalRev)} icon="ðŸ’¹" color={C.success} sub={`${rows.length} days recorded Â· Avg ${fmt(rows.length ? totalRev / rows.length : 0)}/day`} style={{ marginBottom: 20 }} />

      <Card>
        <Table loading={loading} rows={rows} cols={[
          { key: "sale_date",   label: "Date",       render: r => <span style={{ fontWeight: 600, fontFamily: FONT_HEAD, color: C.text }}>{r.sale_date}</span> },
          { key: "franchise",   label: "Franchise",  render: r => <span style={{ color: C.textMd, fontSize: 13 }}>{r.franchise?.name}</span> },
          { key: "cash_sales",  label: "Cash",       render: r => <span style={{ color: C.text }}>{fmt(r.cash_sales)}</span> },
          { key: "upi_sales",   label: "UPI",        render: r => <span style={{ color: C.info }}>{fmt(r.upi_sales)}</span> },
          { key: "card_sales",  label: "Card",       render: r => <span style={{ color: C.purple }}>{fmt(r.card_sales)}</span> },
          { key: "total_sales", label: "Total",      render: r => <span style={{ fontWeight: 800, color: C.success, fontFamily: FONT_HEAD }}>{fmt(r.total_sales)}</span> },
          { key: "covers_count",label: "Covers",     render: r => <span style={{ color: C.textMd }}>{fmtN(r.covers_count)}</span> },
          { key: "actions",     label: "",           render: r => hasPerm("canRecordSales") && <div style={{ display: "flex", gap: 6 }}>
            <Btn variant="secondary" size="sm" onClick={() => openEdit(r)}>Edit</Btn>
            <Btn variant="danger" size="sm" onClick={() => remove(r.id)}>âœ•</Btn>
          </div> },
        ]} />
      </Card>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "create" ? "Record Daily Sales" : "Edit Sale Record"}><SForm /></Modal>
    </div>
  );
}

// â”€â”€â”€ REPORTS PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function ReportsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("overview");
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear]   = useState(new Date().getFullYear());

  const { data: netData,  loading: nLd } = useApi(() => API.reports.network({ month, year }),  [month, year]);
  const { data: plData,   loading: pLd } = useApi(() => API.reports.profitLoss({ month, year, franchise_id: user.isSuperAdmin ? "" : user.franchise_id }), [month, year]);
  const { data: attData,  loading: aLd } = useApi(() => API.reports.attendance({ month, year }), [month, year]);
  const { data: invData,  loading: iLd } = useApi(() => API.reports.inventory(), []);

  const MonthFilter = () => (
    <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
      <Select value={month} onChange={e => setMonth(Number(e.target.value))} style={{ width: 130 }}>
        {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
      </Select>
      <Select value={year} onChange={e => setYear(Number(e.target.value))} style={{ width: 100 }}>
        {[2024, 2025, 2026].map(y => <option key={y}>{y}</option>)}
      </Select>
    </div>
  );

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Comprehensive business intelligence" />
      <Tabs tabs={[{ id: "overview", label: "Network Overview" }, { id: "pl", label: "Profit & Loss" }, { id: "attendance", label: "Attendance" }, { id: "inventory", label: "Inventory" }]} active={tab} onChange={setTab} />

      {tab === "overview" && (
        <>
          <MonthFilter />
          {nLd ? <Spinner /> : netData && <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 20 }}>
              <StatCard label="Network Revenue"  value={fmt(netData.summary?.total_revenue)}  icon="ðŸ’¹" color={C.success} />
              <StatCard label="Network Expenses" value={fmt(netData.summary?.total_expenses)} icon="ðŸ’¸" color={C.danger} />
              <StatCard label="Net Profit"       value={fmt(netData.summary?.net_profit)}     icon="ðŸ†" color={C.primary} />
              <StatCard label="Avg Margin"       value={`${(netData.summary?.avg_margin || 0).toFixed(1)}%`} icon="ðŸ“Š" color={C.accent} />
            </div>
            <Card>
              <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.text, margin: "0 0 16px" }}>Franchise Performance</p>
              <Table rows={netData.franchises || []} loading={false} cols={[
                { key: "franchise", label: "Franchise",  render: r => <span style={{ fontWeight: 700, color: C.text, fontFamily: FONT_HEAD }}>{r.franchise}</span> },
                { key: "city",      label: "City" },
                { key: "revenue",   label: "Revenue",   render: r => <span style={{ color: C.success, fontWeight: 700 }}>{fmt(r.revenue)}</span> },
                { key: "expenses",  label: "Expenses",  render: r => <span style={{ color: C.danger }}>{fmt(r.expenses)}</span> },
                { key: "gross_profit",label: "Profit",  render: r => <span style={{ color: r.gross_profit >= 0 ? C.success : C.danger, fontWeight: 800, fontFamily: FONT_HEAD }}>{fmt(r.gross_profit)}</span> },
                { key: "margin",    label: "Margin",    render: r => <Badge color={r.margin >= 20 ? "green" : r.margin >= 10 ? "yellow" : "red"}>{r.margin}%</Badge> },
                { key: "active_staff", label: "Staff",  render: r => <span style={{ color: C.textMd }}>{r.active_staff}</span> },
              ]} />
            </Card>
          </>}
        </>
      )}

      {tab === "pl" && (
        <>
          <MonthFilter />
          {pLd ? <Spinner /> : plData && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Card>
                <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.text, margin: "0 0 16px" }}>P&L Summary</p>
                {[["Revenue", plData.revenue, C.success], ["Total Expenses", plData.total_expenses, C.danger], ["Salary Total", plData.salary_total, C.info], ["Gross Profit", plData.gross_profit, C.primary]].map(([l, v, col]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: `1px solid ${C.border}` }}>
                    <span style={{ color: C.textMd, fontFamily: FONT_BODY }}>{l}</span>
                    <span style={{ fontWeight: 800, color: col, fontFamily: FONT_HEAD }}>{fmt(v)}</span>
                  </div>
                ))}
                <div style={{ marginTop: 12, padding: "12px 16px", background: C.primary + "15", borderRadius: 8, border: `1px solid ${C.primary}30` }}>
                  <p style={{ fontSize: 12, color: C.textMd, margin: "0 0 4px", fontFamily: FONT_HEAD }}>PROFIT MARGIN</p>
                  <p style={{ fontSize: 24, fontWeight: 900, color: C.primary, fontFamily: FONT_HEAD, margin: 0 }}>{plData.profit_margin}%</p>
                </div>
              </Card>
              <Card>
                <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.text, margin: "0 0 16px" }}>Expense Breakdown</p>
                {Object.entries(plData.expenses_breakdown || {}).map(([cat, amt]) => (
                  <div key={cat} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
                    <span style={{ color: C.textMd, fontFamily: FONT_BODY, fontSize: 14 }}>{cat}</span>
                    <span style={{ fontWeight: 700, color: C.text, fontFamily: FONT_HEAD }}>{fmt(amt)}</span>
                  </div>
                ))}
              </Card>
              <Card style={{ gridColumn: "span 2" }}>
                <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.text, margin: "0 0 16px" }}>6-Month Trend</p>
                <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 100 }}>
                  {(plData.trend || []).map((t, i) => {
                    const max = Math.max(...(plData.trend || []).map(x => x.revenue), 1);
                    return <div key={i} style={{ flex: 1, textAlign: "center" }}>
                      <div style={{ display: "flex", gap: 2, alignItems: "flex-end", height: 80, marginBottom: 4 }}>
                        <div style={{ flex: 1, height: Math.max(4, (t.revenue / max) * 80), background: C.success + "80", borderRadius: "3px 3px 0 0" }} />
                        <div style={{ flex: 1, height: Math.max(4, (t.expenses / max) * 80), background: C.danger + "60", borderRadius: "3px 3px 0 0" }} />
                      </div>
                      <span style={{ fontSize: 10, color: C.textSm, fontFamily: FONT_HEAD }}>{t.label?.split(" ")[0]}</span>
                    </div>;
                  })}
                </div>
              </Card>
            </div>
          )}
        </>
      )}

      {tab === "attendance" && (
        <>
          <MonthFilter />
          <Card>
            <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.text, margin: "0 0 4px" }}>Attendance Report â€” {MONTHS[month - 1]} {year}</p>
            <p style={{ color: C.textMd, fontSize: 13, margin: "0 0 16px", fontFamily: FONT_BODY }}>Network avg: <strong style={{ color: C.success }}>{attData?.avg_attendance_pct || 0}%</strong></p>
            {aLd ? <Spinner /> : <Table rows={attData?.data || []} loading={false} cols={[
              { key: "name",        label: "Employee",   render: r => <span style={{ fontWeight: 700, color: C.text, fontFamily: FONT_HEAD }}>{r.name}</span> },
              { key: "franchise",   label: "Franchise",  render: r => <span style={{ color: C.textMd, fontSize: 13 }}>{r.franchise}</span> },
              { key: "designation", label: "Role",       render: r => <Badge color="blue">{r.designation}</Badge> },
              { key: "present",     label: "Present",    render: r => <span style={{ color: C.success, fontWeight: 700 }}>{r.present}</span> },
              { key: "absent",      label: "Absent",     render: r => <span style={{ color: C.danger }}>{r.absent}</span> },
              { key: "pct",         label: "Attendance", render: r => <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 60, height: 5, background: C.border, borderRadius: 3 }}><div style={{ width: `${r.pct}%`, height: "100%", background: r.pct >= 80 ? C.success : C.warning, borderRadius: 3 }} /></div>
                <span style={{ fontSize: 12, fontWeight: 700, color: r.pct >= 80 ? C.success : C.warning }}>{r.pct}%</span>
              </div> },
            ]} />}
          </Card>
        </>
      )}

      {tab === "inventory" && (
        <div>
          {iLd ? <Spinner /> : invData && <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16, marginBottom: 20 }}>
              <StatCard label="Total Items"  value={invData.summary?.total_items}     icon="ðŸ“¦" color={C.info} />
              <StatCard label="Total Value"  value={fmt(invData.summary?.total_value)} icon="ðŸ’°" color={C.primary} />
              <StatCard label="Low Stock"    value={invData.summary?.low_stock_count}  icon="âš ï¸" color={C.warning} />
            </div>
            {invData.low_stock_items?.length > 0 && <Card style={{ marginBottom: 16, border: `1px solid ${C.warning}40` }}>
              <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.warning, margin: "0 0 12px" }}>âš ï¸ Low Stock Items â€” Reorder Required</p>
              <Table rows={invData.low_stock_items || []} loading={false} cols={[
                { key: "name",          label: "Item",       render: r => <span style={{ fontWeight: 700, color: C.text }}>{r.name}</span> },
                { key: "franchise",     label: "Franchise",  render: r => <span style={{ color: C.textMd }}>{r.franchise}</span> },
                { key: "current_stock", label: "In Stock",   render: r => <span style={{ color: C.danger, fontWeight: 700 }}>{r.current_stock} {r.unit}</span> },
                { key: "min_level",     label: "Min Level",  render: r => <span style={{ color: C.textMd }}>{r.min_level} {r.unit}</span> },
                { key: "deficit",       label: "Deficit",    render: r => <span style={{ color: C.warning, fontWeight: 700 }}>-{r.deficit} {r.unit}</span> },
              ]} />
            </Card>}
            <Card>
              <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.text, margin: "0 0 16px" }}>By Category</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 12 }}>
                {Object.entries(invData.by_category || {}).map(([cat, info]) => (
                  <div key={cat} style={{ padding: "14px 16px", background: C.bg, borderRadius: 10, border: `1px solid ${C.border}` }}>
                    <p style={{ fontWeight: 800, color: C.text, fontFamily: FONT_HEAD, margin: "0 0 6px", fontSize: 14 }}>{cat}</p>
                    <p style={{ color: C.success, fontWeight: 700, fontFamily: FONT_HEAD, margin: "0 0 2px" }}>{fmt(info.total_value)}</p>
                    <p style={{ fontSize: 12, color: C.textMd, margin: 0 }}>{info.count} items {info.low_stock > 0 && <span style={{ color: C.warning }}>Â· {info.low_stock} low</span>}</p>
                  </div>
                ))}
              </div>
            </Card>
          </>}
        </div>
      )}
    </div>
  );
}

// â”€â”€â”€ PERMISSIONS PAGE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function PermissionsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(null);
  const [localPerms, setLocalPerms] = useState({ ...PERMS });

  const roles = user?.role === "super_admin"
    ? ["super_admin","franchise_manager","manager","employee"]
    : ["manager","employee"];

  const PERM_LABELS = {
    canViewAll:          "View All Franchises",
    canManageFranchises: "Manage Franchises",
    canManageUsers:      "Manage Users",
    canApproveExpenses:  "Approve Expenses",
    canViewReports:      "View Reports",
    canManageSalary:     "Manage Salary",
    canManageInventory:  "Manage Inventory",
    canManageEmployees:  "Manage Employees",
    canRecordSales:      "Record Daily Sales",
    canMarkAttendance:   "Mark Attendance",
    canManagePermissions:"Manage Permissions",
  };

  const toggle = (role, perm) => {
    if (role === "super_admin") { toast("Super Admin permissions cannot be changed", "error"); return; }
    setLocalPerms(p => ({ ...p, [role]: { ...p[role], [perm]: !p[role][perm] } }));
  };

  const save = (role) => {
    Object.assign(PERMS[role], localPerms[role]);
    toast(`${ROLE_LABELS[role]} permissions saved`);
    setEditing(null);
  };

  return (
    <div>
      <PageHeader title="Roles & Permissions" subtitle="Control what each role can access and do" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
        {roles.map(role => {
          const perms = localPerms[role] || {};
          const isEditing = editing === role;
          const isLocked  = role === "super_admin";
          return <Card key={role}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <p style={{ fontFamily: FONT_HEAD, fontWeight: 900, fontSize: 16, color: C.text, margin: "0 0 4px" }}>{ROLE_LABELS[role]}</p>
                <Badge color={role === "super_admin" ? "red" : role === "franchise_manager" ? "gold" : role === "manager" ? "blue" : "green"}>{role.replace("_", " ")}</Badge>
              </div>
              {!isLocked && (
                isEditing
                  ? <div style={{ display: "flex", gap: 8 }}>
                      <Btn size="sm" onClick={() => save(role)}>Save</Btn>
                      <Btn size="sm" variant="secondary" onClick={() => { setLocalPerms(p => ({ ...p, [role]: { ...PERMS[role] } })); setEditing(null); }}>Cancel</Btn>
                    </div>
                  : <Btn size="sm" variant="secondary" onClick={() => setEditing(role)}>Edit</Btn>
              )}
              {isLocked && <Badge color="red">Locked</Badge>}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {Object.entries(PERM_LABELS).map(([perm, label]) => {
                const on = perms[perm] ?? false;
                return <div key={perm} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: C.bg, borderRadius: 8, border: `1px solid ${C.border}` }}>
                  <span style={{ fontSize: 13, color: C.textMd, fontFamily: FONT_BODY }}>{label}</span>
                  <button onClick={() => isEditing && toggle(role, perm)} style={{ width: 40, height: 22, borderRadius: 11, border: "none", background: on ? C.success : C.border, cursor: isEditing && !isLocked ? "pointer" : "default", transition: "background .2s", position: "relative", flexShrink: 0 }}>
                    <span style={{ position: "absolute", top: 3, left: on ? 21 : 3, width: 16, height: 16, borderRadius: "50%", background: C.white, transition: "left .2s", boxShadow: "0 1px 4px rgba(0,0,0,.4)" }} />
                  </button>
                </div>;
              })}
            </div>
          </Card>;
        })}
      </div>

      <Card style={{ marginTop: 24, border: `1px solid ${C.info}30` }}>
        <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.info, margin: "0 0 12px" }}>â„¹ Permission Inheritance Rules</p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {[
            ["Super Admin", "Full access to everything. Cannot be restricted.", C.danger],
            ["Franchise Manager", "Can manage their own franchise, create managers, and approve expenses.", C.accent],
            ["Manager", "Limited to what Franchise Manager grants. Cannot approve expenses by default.", C.info],
            ["Employee", "View-only access to own profile and attendance.", C.success],
          ].map(([role, desc, col]) => (
            <div key={role} style={{ padding: "12px 16px", background: col + "10", borderRadius: 10, border: `1px solid ${col}25` }}>
              <p style={{ fontWeight: 700, color: col, fontFamily: FONT_HEAD, margin: "0 0 4px", fontSize: 14 }}>{role}</p>
              <p style={{ color: C.textMd, fontSize: 13, fontFamily: FONT_BODY, margin: 0 }}>{desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// â”€â”€â”€ USERS PAGE (super admin) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function UsersPage() {
  const { toast } = useToast();
  const [modal, setModal]   = useState(null);
  const [form, setForm]     = useState({});
  const [saving, setSaving] = useState(false);

  const { data: frData }  = useApi(() => API.franchise.list());
  const { data, loading, refetch } = useApi(() => API.users.list({ per_page: 50 }));
  const rows       = data?.data || [];
  const franchises = frData?.data || [];

  const openCreate = () => { setForm({ name: "", email: "", password: "", role: "manager", franchise_id: "", phone: "" }); setModal("create"); };
  const openEdit   = (r) => { setForm({ ...r }); setModal("edit"); };

  const save = async () => {
    setSaving(true);
    try {
      if (modal === "create") { await API.users.create(form); toast("User created!"); }
      else { await API.users.update(form.id, form); toast("User updated!"); }
      setModal(null); refetch();
    } catch (e) { toast(e.message, "error"); } finally { setSaving(false); }
  };

  const toggleStatus = async (id) => {
    try { const d = await API.users.toggle(id); toast(`User ${d.status}`); refetch(); }
    catch (e) { toast(e.message, "error"); }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete user?")) return;
    try { await API.users.delete(id); toast("Deleted"); refetch(); }
    catch (e) { toast(e.message, "error"); }
  };

  const UForm = () => <>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      <Input label="Full Name" value={form.name || ""} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
      <Input label="Email" type="email" value={form.email || ""} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
    </div>
    {modal === "create" && <Input label="Password" type="password" value={form.password || ""} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 8 characters" />}
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
      <Select label="Role" value={form.role || ""} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
        <option value="super_admin">Super Admin</option>
        <option value="franchise_manager">Franchise Manager</option>
        <option value="manager">Manager</option>
        <option value="employee">Employee</option>
      </Select>
      <Select label="Franchise" value={form.franchise_id || ""} onChange={e => setForm(f => ({ ...f, franchise_id: e.target.value }))}>
        <option value="">No Franchise</option>
        {franchises.map(fr => <option key={fr.id} value={fr.id}>{fr.name}</option>)}
      </Select>
    </div>
    <Input label="Phone" value={form.phone || ""} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="9XXXXXXXXX" />
    {modal === "edit" && <Select label="Status" value={form.status || "active"} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
      <option value="active">Active</option><option value="inactive">Inactive</option>
    </Select>}
    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
      <Btn variant="secondary" onClick={() => setModal(null)}>Cancel</Btn>
      <Btn loading={saving} onClick={save}>{modal === "create" ? "Create User" : "Save Changes"}</Btn>
    </div>
  </>;

  return (
    <div>
      <PageHeader title="User Management" subtitle="All system users and access control" action={<Btn onClick={openCreate}>+ Create User</Btn>} />
      <Card>
        <Table loading={loading} rows={rows} cols={[
          { key: "name",         label: "User",       render: r => <div><p style={{ fontWeight: 700, color: C.text, margin: "0 0 2px", fontFamily: FONT_HEAD }}>{r.name}</p><p style={{ fontSize: 12, color: C.textMd, margin: 0 }}>{r.email}</p></div> },
          { key: "role",         label: "Role",       render: r => <Badge color={r.role === "super_admin" ? "red" : r.role === "franchise_manager" ? "gold" : r.role === "manager" ? "blue" : "green"}>{ROLE_LABELS[r.role]}</Badge> },
          { key: "franchise",    label: "Franchise",  render: r => <span style={{ color: C.textMd, fontSize: 13 }}>{r.franchise?.name || "â€”"}</span> },
          { key: "phone",        label: "Phone",      render: r => <span style={{ color: C.textMd, fontSize: 13 }}>{r.phone || "â€”"}</span> },
          { key: "status",       label: "Status",     render: r => <Badge color={r.status === "active" ? "green" : "gray"}>{r.status}</Badge> },
          { key: "actions",      label: "",           render: r => <div style={{ display: "flex", gap: 6 }}>
            <Btn variant="secondary" size="sm" onClick={() => openEdit(r)}>Edit</Btn>
            <Btn variant={r.status === "active" ? "danger" : "success"} size="sm" onClick={() => toggleStatus(r.id)}>{r.status === "active" ? "Disable" : "Enable"}</Btn>
            <Btn variant="danger" size="sm" onClick={() => remove(r.id)}>âœ•</Btn>
          </div> },
        ]} />
      </Card>
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === "create" ? "Create User" : "Edit User"}><UForm /></Modal>
    </div>
  );
}

// â”€â”€â”€ EMPLOYEE SELF VIEW â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function MyProfilePage() {
  const { user } = useAuth();
  const { data, loading } = useApi(() => user.employee_id ? API.employee.get(user.employee_id) : Promise.resolve(null));
  const emp = data?.data;

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Your personal dashboard" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16 }}>
        <Card>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div style={{ width: 72, height: 72, borderRadius: "50%", background: C.success + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, margin: "0 auto 12px", border: `2px solid ${C.success}40` }}>
              {user?.name?.[0]}
            </div>
            <h2 style={{ fontFamily: FONT_HEAD, fontSize: 20, fontWeight: 900, color: C.text, margin: "0 0 4px" }}>{user?.name}</h2>
            <Badge color="green">{emp?.designation || "Employee"}</Badge>
          </div>
          {emp && [["Franchise", emp.franchise_name], ["Email", user.email], ["Phone", user.phone || "â€”"], ["Joined", emp.joined_date]].map(([l, v]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ fontSize: 13, color: C.textMd, fontFamily: FONT_BODY }}>{l}</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.text, fontFamily: FONT_HEAD }}>{v}</span>
            </div>
          ))}
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <StatCard label="Monthly Salary" value={fmt(emp?.salary)} icon="ðŸ’¼" color={C.primary} />
            <StatCard label="Attendance" value={`${emp?.attendance_pct || 0}%`} icon="ðŸ“…" color={C.success} />
          </div>
          <Card>
            <p style={{ fontFamily: FONT_HEAD, fontWeight: 800, fontSize: 16, color: C.text, margin: "0 0 12px" }}>This Month Attendance</p>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {Array.from({ length: 28 }, (_, i) => {
                const att = emp?.attendances?.[i];
                const col = att?.status === "present" ? C.success : att?.status === "absent" ? C.danger : att?.status === "half_day" ? C.warning : C.border;
                return <div key={i} title={`Day ${i + 1}${att ? `: ${att.status}` : ""}`} style={{ width: 28, height: 28, borderRadius: 6, background: col + (att ? "" : "30"), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: att ? C.white : C.textSm, fontFamily: FONT_HEAD }}>
                  {i + 1}
                </div>;
              })}
            </div>
            <div style={{ display: "flex", gap: 16, marginTop: 14 }}>
              {[["Present", C.success], ["Absent", C.danger], ["Half Day", C.warning]].map(([l, c]) => <span key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: C.textMd }}><span style={{ width: 10, height: 10, borderRadius: 3, background: c, display: "inline-block" }} />{l}</span>)}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

// â”€â”€â”€ APP SHELL â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function AppShell() {
  const { user, loading } = useAuth();
  const [page, setPage]   = useState("dashboard");

  useEffect(() => {
    const hash = window.location.hash.replace("#/", "") || "dashboard";
    setPage(hash);
    const handler = () => { const h = window.location.hash.replace("#/", "") || "dashboard"; setPage(h); };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  useEffect(() => { window.location.hash = `#/${page}`; }, [page]);

  if (loading) return <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}><Spinner /></div>;
  if (!user)   return <LoginPage />;

  const PAGES = {
    dashboard:   user?.role === "employee" ? <MyProfilePage /> : <DashboardPage />,
    franchises:  <FranchisesPage />,
    employees:   <EmployeesPage />,
    attendance:  <AttendancePage />,
    inventory:   <InventoryPage />,
    expenses:    <ExpensesPage />,
    salary:      <SalaryPage />,
    sales:       <SalesPage />,
    reports:     <ReportsPage />,
    permissions: <PermissionsPage />,
    users:       <UsersPage />,
  };

  const validPages = NAV_ITEMS.filter(n => n.roles.includes(user?.role)).map(n => n.id);
  const currentPage = validPages.includes(page) ? page : "dashboard";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: C.bg, fontFamily: FONT_BODY, color: C.text }}>
      <Sidebar page={currentPage} setPage={setPage} />
      <main style={{ flex: 1, padding: 28, overflowY: "auto", minWidth: 0 }}>
        {PAGES[currentPage] || <DashboardPage />}
      </main>
    </div>
  );
}

// â”€â”€â”€ ROOT â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export default function App() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${C.bg}; color: ${C.text}; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: ${C.borderLt}; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes slideIn { from { transform: translateX(20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .4; } }
        select option { background: ${C.sidebar}; color: ${C.text}; }
      `}</style>
      <AuthProvider>
        <ToastProvider>
          <AppShell />
        </ToastProvider>
      </AuthProvider>
    </>
  );
}