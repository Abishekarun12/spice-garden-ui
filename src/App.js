import { useState } from "react";

// ─── Color palette & design tokens ───────────────────────────────────────────
const COLORS = {
  primary: "#B5451B",
  primaryLight: "#E8672E",
  primaryDark: "#8B3214",
  accent: "#F5A623",
  success: "#27AE60",
  danger: "#E74C3C",
  warning: "#F39C12",
  info: "#2980B9",
  dark: "#1A1A2E",
  sidebar: "#16213E",
  cardBg: "#ffffff",
  pageBg: "#F4F5F7",
  text: "#2D3748",
  muted: "#718096",
  border: "#E2E8F0",
};

// ─── Mock Data ────────────────────────────────────────────────────────────────
const FRANCHISES = [
  { id: 1, name: "Spice Garden - Anna Nagar", city: "Chennai", manager: "Rajan K.", revenue: 248000, expenses: 162000, status: "active" },
  { id: 2, name: "Spice Garden - Adyar", city: "Chennai", manager: "Priya M.", revenue: 312000, expenses: 198000, status: "active" },
  { id: 3, name: "Spice Garden - Coimbatore", city: "Coimbatore", manager: "Suresh R.", revenue: 187000, expenses: 134000, status: "active" },
  { id: 4, name: "Spice Garden - Madurai", city: "Madurai", manager: "Kavitha N.", revenue: 145000, expenses: 112000, status: "warning" },
];

const EMPLOYEES = [
  { id: 1, name: "Arjun Kumar", role: "Chef", franchise: "Anna Nagar", salary: 28000, attendance: 26, totalDays: 28, status: "active" },
  { id: 2, name: "Meena Devi", role: "Cashier", franchise: "Adyar", salary: 18000, attendance: 27, totalDays: 28, status: "active" },
  { id: 3, name: "Ravi Shankar", role: "Waiter", franchise: "Anna Nagar", salary: 15000, attendance: 24, totalDays: 28, status: "active" },
  { id: 4, name: "Lakshmi S.", role: "Kitchen Helper", franchise: "Coimbatore", salary: 13000, attendance: 20, totalDays: 28, status: "warning" },
  { id: 5, name: "Dinesh P.", role: "Manager", franchise: "Madurai", salary: 35000, attendance: 28, totalDays: 28, status: "active" },
  { id: 6, name: "Saranya V.", role: "Chef", franchise: "Adyar", salary: 30000, attendance: 25, totalDays: 28, status: "active" },
];

const INVENTORY = [
  { id: 1, item: "Chicken (kg)", category: "Protein", stock: 85, unit: "kg", minStock: 30, cost: 220, lastUpdated: "2025-05-10" },
  { id: 2, item: "Basmati Rice (kg)", category: "Grain", stock: 120, unit: "kg", minStock: 50, cost: 85, lastUpdated: "2025-05-10" },
  { id: 3, item: "Cooking Oil (L)", category: "Oil", stock: 18, unit: "L", minStock: 20, cost: 180, lastUpdated: "2025-05-09" },
  { id: 4, item: "Tomatoes (kg)", category: "Vegetable", stock: 45, unit: "kg", minStock: 15, cost: 40, lastUpdated: "2025-05-10" },
  { id: 5, item: "Onions (kg)", category: "Vegetable", stock: 60, unit: "kg", minStock: 20, cost: 30, lastUpdated: "2025-05-10" },
  { id: 6, item: "Spice Mix (kg)", category: "Spice", stock: 12, unit: "kg", minStock: 5, cost: 450, lastUpdated: "2025-05-08" },
  { id: 7, item: "Paneer (kg)", category: "Dairy", stock: 8, unit: "kg", minStock: 10, cost: 380, lastUpdated: "2025-05-09" },
  { id: 8, item: "Mutton (kg)", category: "Protein", stock: 35, unit: "kg", minStock: 15, cost: 620, lastUpdated: "2025-05-10" },
];

const EXPENSES = [
  { id: 1, category: "Ingredients", description: "Weekly chicken & mutton purchase", amount: 42000, date: "2025-05-08", franchise: "Anna Nagar", approved: true },
  { id: 2, category: "Salary", description: "May salary advance - kitchen staff", amount: 18000, date: "2025-05-07", franchise: "Adyar", approved: true },
  { id: 3, category: "Utilities", description: "Electricity bill - April", amount: 12500, date: "2025-05-06", franchise: "Coimbatore", approved: true },
  { id: 4, category: "Maintenance", description: "AC servicing", amount: 4500, date: "2025-05-05", franchise: "Anna Nagar", approved: false },
  { id: 5, category: "Ingredients", description: "Vegetable & spice restock", amount: 8200, date: "2025-05-04", franchise: "Madurai", approved: true },
  { id: 6, category: "Marketing", description: "Social media promotion - May", amount: 15000, date: "2025-05-03", franchise: "Adyar", approved: false },
];

const SALES = [
  { month: "Jan", revenue: 680000, expenses: 490000 },
  { month: "Feb", revenue: 720000, expenses: 510000 },
  { month: "Mar", revenue: 810000, expenses: 540000 },
  { month: "Apr", revenue: 760000, expenses: 525000 },
  { month: "May", revenue: 892000, expenses: 606000 },
];

// ─── Utility ──────────────────────────────────────────────────────────────────
const fmt = (n) => "₹" + n.toLocaleString("en-IN");
const pct = (a, b) => Math.round((a / b) * 100);

// ─── UI Primitives ────────────────────────────────────────────────────────────
const Badge = ({ color, children }) => {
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

const Card = ({ children, style = {} }) => (
  <div style={{ background: "#fff", borderRadius: 12, border: `1px solid ${COLORS.border}`, padding: "20px 24px", ...style }}>
    {children}
  </div>
);

const StatCard = ({ label, value, sub, color = COLORS.primary, icon }) => (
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

const SectionHeader = ({ title, action }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
    <h2 style={{ fontSize: 18, fontWeight: 700, color: COLORS.text, margin: 0 }}>{title}</h2>
    {action && <button style={{ background: COLORS.primary, color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>{action}</button>}
  </div>
);

// ─── Simple Bar Chart ─────────────────────────────────────────────────────────
const BarChart = ({ data }) => {
  const max = Math.max(...data.map((d) => d.revenue));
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
const DonutChart = ({ segments }) => {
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

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const NAV = {
  superadmin: [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "franchises", icon: "🏪", label: "Franchises" },
    { id: "employees", icon: "👥", label: "Employees" },
    { id: "inventory", icon: "📦", label: "Inventory" },
    { id: "expenses", icon: "💰", label: "Expenses" },
    { id: "attendance", icon: "📅", label: "Attendance" },
    { id: "reports", icon: "📊", label: "Reports" },
  ],
  franchise_manager: [
    { id: "dashboard", icon: "🏠", label: "My Dashboard" },
    { id: "employees", icon: "👥", label: "My Team" },
    { id: "inventory", icon: "📦", label: "Inventory" },
    { id: "expenses", icon: "💰", label: "Expenses" },
    { id: "attendance", icon: "📅", label: "Attendance" },
    { id: "reports", icon: "📊", label: "Reports" },
  ],
  manager: [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "inventory", icon: "📦", label: "Inventory" },
    { id: "expenses", icon: "💰", label: "Expenses" },
    { id: "attendance", icon: "📅", label: "Attendance" },
  ],
  employee: [
    { id: "dashboard", icon: "🏠", label: "My Profile" },
    { id: "attendance", icon: "📅", label: "My Attendance" },
  ],
};

const ROLE_LABELS = {
  superadmin: "Super Admin",
  franchise_manager: "Franchise Manager",
  manager: "Manager",
  employee: "Employee",
};

const Sidebar = ({ role, active, onNav, onRoleChange }) => {
  const nav = NAV[role] || NAV.superadmin;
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
      {/* Role selector (demo) */}
      <div style={{ padding: "14px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 10, fontWeight: 700, letterSpacing: 1, margin: "0 0 6px", textTransform: "uppercase" }}>Switch Role (Demo)</p>
        <select value={role} onChange={(e) => onRoleChange(e.target.value)}
          style={{ width: "100%", background: "rgba(255,255,255,0.08)", color: "#fff", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 8, padding: "7px 10px", fontSize: 12, cursor: "pointer" }}>
          {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k} style={{ background: COLORS.sidebar }}>{v}</option>)}
        </select>
      </div>
      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 12px" }}>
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
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>👤</div>
          <div>
            <p style={{ color: "#fff", fontSize: 13, fontWeight: 600, margin: 0 }}>Admin User</p>
            <p style={{ color: COLORS.accent, fontSize: 11, margin: 0 }}>{ROLE_LABELS[role]}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Page: Super Admin Dashboard ──────────────────────────────────────────────
const SuperAdminDashboard = () => {
  const totalRevenue = FRANCHISES.reduce((s, f) => s + f.revenue, 0);
  const totalExpenses = FRANCHISES.reduce((s, f) => s + f.expenses, 0);
  const netProfit = totalRevenue - totalExpenses;
  const lowStock = INVENTORY.filter((i) => i.stock < i.minStock).length;
  const pendingExpenses = EXPENSES.filter((e) => !e.approved).length;

  const expSegments = [
    { label: "Ingredients", pct: 42, color: COLORS.primary },
    { label: "Salary", pct: 31, color: COLORS.accent },
    { label: "Utilities", pct: 14, color: COLORS.info },
    { label: "Other", pct: 13, color: "#95A5A6" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: COLORS.text, margin: 0 }}>Overview Dashboard</h1>
        <p style={{ color: COLORS.muted, margin: "4px 0 0", fontSize: 14 }}>All Franchise Network — May 2025</p>
      </div>
      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Revenue" value={fmt(totalRevenue)} sub="This month" color={COLORS.success} icon="💹" />
        <StatCard label="Total Expenses" value={fmt(totalExpenses)} sub="This month" color={COLORS.danger} icon="💸" />
        <StatCard label="Net Profit" value={fmt(netProfit)} sub={`Margin ${pct(netProfit, totalRevenue)}%`} color={COLORS.primary} icon="🏆" />
        <StatCard label="Active Franchises" value={FRANCHISES.length} sub={`${lowStock} low stock alerts`} color={COLORS.accent} icon="🏪" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 24 }}>
        {/* Revenue chart */}
        <Card>
          <SectionHeader title="Revenue vs Expenses (5 months)" />
          <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: COLORS.muted }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: COLORS.primary, display: "inline-block" }} /> Revenue
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: COLORS.muted }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: "#FDE8E8", display: "inline-block" }} /> Expenses
            </span>
          </div>
          <BarChart data={SALES} />
        </Card>
        {/* Expense breakdown */}
        <Card>
          <SectionHeader title="Expense Breakdown" />
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <DonutChart segments={expSegments} />
            <div style={{ flex: 1 }}>
              {expSegments.map((s) => (
                <div key={s.label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: COLORS.text }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.color, display: "inline-block" }} />
                    {s.label}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: COLORS.text }}>{s.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
      {/* Franchise table */}
      <Card>
        <SectionHeader title="Franchise Performance" action="+ Add Franchise" />
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              {["Franchise", "City", "Manager", "Revenue", "Expenses", "Profit", "Status"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FRANCHISES.map((f) => {
              const profit = f.revenue - f.expenses;
              return (
                <tr key={f.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "12px 12px", fontWeight: 600, color: COLORS.text }}>{f.name}</td>
                  <td style={{ padding: "12px 12px", color: COLORS.muted }}>{f.city}</td>
                  <td style={{ padding: "12px 12px", color: COLORS.text }}>{f.manager}</td>
                  <td style={{ padding: "12px 12px", color: COLORS.success, fontWeight: 600 }}>{fmt(f.revenue)}</td>
                  <td style={{ padding: "12px 12px", color: COLORS.danger }}>{fmt(f.expenses)}</td>
                  <td style={{ padding: "12px 12px", fontWeight: 700, color: profit > 0 ? COLORS.success : COLORS.danger }}>{fmt(profit)}</td>
                  <td style={{ padding: "12px 12px" }}>
                    <Badge color={f.status === "active" ? "green" : "yellow"}>{f.status === "active" ? "Healthy" : "Review"}</Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {pendingExpenses > 0 && (
          <div style={{ marginTop: 16, padding: "10px 14px", background: "#FFF3CD", borderRadius: 8, fontSize: 13, color: "#856404", fontWeight: 600 }}>
            ⚠️ {pendingExpenses} expense(s) pending approval across all franchises
          </div>
        )}
      </Card>
    </div>
  );
};

// ─── Page: Employees ──────────────────────────────────────────────────────────
const EmployeesPage = ({ role }) => {
  const [search, setSearch] = useState("");
  const filtered = EMPLOYEES.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.role.toLowerCase().includes(search.toLowerCase())
  );
  const totalSalary = EMPLOYEES.reduce((s, e) => s + e.salary, 0);

  return (
    <div>
      <SectionHeader title="Employee Management" action="+ Add Employee" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Staff" value={EMPLOYEES.length} color={COLORS.info} icon="👥" />
        <StatCard label="Monthly Payroll" value={fmt(totalSalary)} color={COLORS.primary} icon="💼" />
        <StatCard label="Avg Attendance" value={`${Math.round(EMPLOYEES.reduce((s, e) => s + pct(e.attendance, e.totalDays), 0) / EMPLOYEES.length)}%`} color={COLORS.success} icon="✅" />
      </div>
      <Card>
        <div style={{ marginBottom: 16 }}>
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employees..." style={{ padding: "9px 14px", borderRadius: 8, border: `1px solid ${COLORS.border}`, width: 280, fontSize: 14, color: COLORS.text }} />
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              {["Name", "Role", "Franchise", "Salary", "Attendance", "Status", "Actions"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((emp) => {
              const attPct = pct(emp.attendance, emp.totalDays);
              return (
                <tr key={emp.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "12px 12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: "50%", background: COLORS.primary + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>👤</div>
                      <span style={{ fontWeight: 600, color: COLORS.text }}>{emp.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 12px" }}><Badge color="blue">{emp.role}</Badge></td>
                  <td style={{ padding: "12px 12px", color: COLORS.muted }}>{emp.franchise}</td>
                  <td style={{ padding: "12px 12px", fontWeight: 600, color: COLORS.text }}>{fmt(emp.salary)}</td>
                  <td style={{ padding: "12px 12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1, height: 6, background: COLORS.border, borderRadius: 3, maxWidth: 80 }}>
                        <div style={{ width: `${attPct}%`, height: "100%", background: attPct >= 85 ? COLORS.success : COLORS.warning, borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 13, color: COLORS.text }}>{attPct}%</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 12px" }}><Badge color={emp.status === "active" ? "green" : "yellow"}>{emp.status}</Badge></td>
                  <td style={{ padding: "12px 12px" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: `1px solid ${COLORS.border}`, background: "#fff", cursor: "pointer", color: COLORS.text }}>Edit</button>
                      {role === "superadmin" && <button style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: `1px solid ${COLORS.danger}`, background: "#fff", cursor: "pointer", color: COLORS.danger }}>Remove</button>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

// ─── Page: Inventory ──────────────────────────────────────────────────────────
const InventoryPage = () => {
  const lowItems = INVENTORY.filter((i) => i.stock < i.minStock);
  return (
    <div>
      <SectionHeader title="Inventory / Stock Management" action="+ Add Item" />
      {lowItems.length > 0 && (
        <div style={{ background: "#FFF3CD", border: "1px solid #FFEEBA", borderRadius: 8, padding: "12px 16px", marginBottom: 20, fontSize: 14, color: "#856404", fontWeight: 600 }}>
          ⚠️ Low Stock Alert: {lowItems.map((i) => i.item).join(", ")}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Items" value={INVENTORY.length} color={COLORS.info} icon="📦" />
        <StatCard label="Low Stock" value={lowItems.length} color={COLORS.warning} icon="⚠️" />
        <StatCard label="Stock Value" value={fmt(INVENTORY.reduce((s, i) => s + i.stock * i.cost, 0))} color={COLORS.primary} icon="💰" />
      </div>
      <Card>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              {["Item", "Category", "In Stock", "Min Stock", "Unit Cost", "Total Value", "Status", "Actions"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {INVENTORY.map((item) => {
              const isLow = item.stock < item.minStock;
              const totalVal = item.stock * item.cost;
              const stockPct = Math.min(100, Math.round((item.stock / (item.minStock * 3)) * 100));
              return (
                <tr key={item.id} style={{ borderBottom: `1px solid ${COLORS.border}`, background: isLow ? "#FFFBF0" : "transparent" }}>
                  <td style={{ padding: "12px 12px", fontWeight: 600, color: COLORS.text }}>{item.item}</td>
                  <td style={{ padding: "12px 12px" }}><Badge color="blue">{item.category}</Badge></td>
                  <td style={{ padding: "12px 12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontWeight: 700, color: isLow ? COLORS.danger : COLORS.success }}>{item.stock}</span>
                      <div style={{ width: 60, height: 5, background: COLORS.border, borderRadius: 3 }}>
                        <div style={{ width: `${stockPct}%`, height: "100%", background: isLow ? COLORS.danger : COLORS.success, borderRadius: 3 }} />
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 12px", color: COLORS.muted }}>{item.minStock} {item.unit}</td>
                  <td style={{ padding: "12px 12px", color: COLORS.text }}>₹{item.cost}/{item.unit}</td>
                  <td style={{ padding: "12px 12px", fontWeight: 600 }}>{fmt(totalVal)}</td>
                  <td style={{ padding: "12px 12px" }}><Badge color={isLow ? "red" : "green"}>{isLow ? "Low Stock" : "OK"}</Badge></td>
                  <td style={{ padding: "12px 12px" }}>
                    <button style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: `1px solid ${COLORS.primary}`, background: isLow ? COLORS.primary : "#fff", color: isLow ? "#fff" : COLORS.primary, cursor: "pointer", fontWeight: isLow ? 600 : 400 }}>
                      {isLow ? "Reorder" : "Update"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

// ─── Page: Expenses ───────────────────────────────────────────────────────────
const ExpensesPage = ({ role }) => {
  const [filter, setFilter] = useState("all");
  const cats = ["all", ...new Set(EXPENSES.map((e) => e.category))];
  const filtered = filter === "all" ? EXPENSES : EXPENSES.filter((e) => e.category === filter);
  const total = EXPENSES.reduce((s, e) => s + e.amount, 0);
  const pending = EXPENSES.filter((e) => !e.approved).reduce((s, e) => s + e.amount, 0);

  return (
    <div>
      <SectionHeader title="Expense Tracking" action="+ Add Expense" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Expenses" value={fmt(total)} color={COLORS.danger} icon="💸" />
        <StatCard label="Pending Approval" value={fmt(pending)} color={COLORS.warning} icon="⏳" />
        <StatCard label="Approved" value={fmt(total - pending)} color={COLORS.success} icon="✅" />
      </div>
      <Card>
        <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
          {cats.map((c) => (
            <button key={c} onClick={() => setFilter(c)}
              style={{ padding: "6px 14px", borderRadius: 20, border: `1px solid ${filter === c ? COLORS.primary : COLORS.border}`, background: filter === c ? COLORS.primary : "#fff", color: filter === c ? "#fff" : COLORS.text, fontSize: 13, cursor: "pointer", fontWeight: filter === c ? 600 : 400, textTransform: "capitalize" }}>
              {c}
            </button>
          ))}
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              {["Description", "Category", "Franchise", "Amount", "Date", "Status", "Actions"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((exp) => (
              <tr key={exp.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "12px 12px", fontWeight: 500, color: COLORS.text }}>{exp.description}</td>
                <td style={{ padding: "12px 12px" }}>
                  <Badge color={exp.category === "Ingredients" ? "green" : exp.category === "Salary" ? "blue" : exp.category === "Utilities" ? "gray" : "yellow"}>{exp.category}</Badge>
                </td>
                <td style={{ padding: "12px 12px", color: COLORS.muted }}>{exp.franchise}</td>
                <td style={{ padding: "12px 12px", fontWeight: 700, color: COLORS.text }}>{fmt(exp.amount)}</td>
                <td style={{ padding: "12px 12px", color: COLORS.muted }}>{exp.date}</td>
                <td style={{ padding: "12px 12px" }}><Badge color={exp.approved ? "green" : "yellow"}>{exp.approved ? "Approved" : "Pending"}</Badge></td>
                <td style={{ padding: "12px 12px" }}>
                  {!exp.approved && (role === "superadmin" || role === "franchise_manager") && (
                    <button style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: "none", background: COLORS.success, color: "#fff", cursor: "pointer", fontWeight: 600 }}>Approve</button>
                  )}
                  {exp.approved && <span style={{ fontSize: 12, color: COLORS.muted }}>—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

// ─── Page: Attendance ─────────────────────────────────────────────────────────
const AttendancePage = () => {
  const days = Array.from({ length: 28 }, (_, i) => i + 1);
  const randomAtt = (seed, total) => days.slice(0, total).map((d) => d % (seed + 3) !== 0);

  return (
    <div>
      <SectionHeader title="Attendance Tracker — May 2025" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Present Today" value="18 / 22" color={COLORS.success} icon="✅" />
        <StatCard label="Absent Today" value="4" color={COLORS.danger} icon="❌" />
        <StatCard label="Avg This Month" value="89%" color={COLORS.info} icon="📅" />
      </div>
      <Card>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
                <th style={{ textAlign: "left", padding: "8px 12px", minWidth: 140, color: COLORS.muted, fontWeight: 600, fontSize: 12 }}>Employee</th>
                {days.map((d) => (
                  <th key={d} style={{ padding: "4px 2px", color: COLORS.muted, fontWeight: 600, fontSize: 11, textAlign: "center", minWidth: 22 }}>{d}</th>
                ))}
                <th style={{ textAlign: "right", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12 }}>%</th>
              </tr>
            </thead>
            <tbody>
              {EMPLOYEES.map((emp, idx) => {
                const att = randomAtt(idx, 28);
                const present = att.filter(Boolean).length;
                const pctVal = pct(present, 28);
                return (
                  <tr key={emp.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                    <td style={{ padding: "8px 12px" }}>
                      <div style={{ fontWeight: 600, color: COLORS.text, fontSize: 13 }}>{emp.name}</div>
                      <div style={{ color: COLORS.muted, fontSize: 11 }}>{emp.franchise}</div>
                    </td>
                    {att.map((p, i) => (
                      <td key={i} style={{ padding: "3px 2px", textAlign: "center" }}>
                        <div style={{ width: 16, height: 16, borderRadius: 3, background: p ? COLORS.success + "30" : COLORS.danger + "25", border: `1px solid ${p ? COLORS.success + "60" : COLORS.danger + "40"}`, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9 }}>
                          {p ? "✓" : "✗"}
                        </div>
                      </td>
                    ))}
                    <td style={{ padding: "8px 12px", textAlign: "right", fontWeight: 700, color: pctVal >= 85 ? COLORS.success : COLORS.warning }}>{pctVal}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// ─── Page: Franchises ─────────────────────────────────────────────────────────
const FranchisesPage = () => (
  <div>
    <SectionHeader title="Franchise Management" action="+ Add Franchise" />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
      {FRANCHISES.map((f) => {
        const profit = f.revenue - f.expenses;
        const margin = pct(profit, f.revenue);
        return (
          <Card key={f.id}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.text, margin: 0 }}>{f.name}</h3>
                <p style={{ color: COLORS.muted, margin: "4px 0 0", fontSize: 13 }}>📍 {f.city} · Manager: {f.manager}</p>
              </div>
              <Badge color={f.status === "active" ? "green" : "yellow"}>{f.status === "active" ? "Healthy" : "Review"}</Badge>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              {[["Revenue", fmt(f.revenue), COLORS.success], ["Expenses", fmt(f.expenses), COLORS.danger], ["Profit", fmt(profit), COLORS.primary]].map(([l, v, c]) => (
                <div key={l} style={{ textAlign: "center", padding: "10px 8px", background: COLORS.pageBg, borderRadius: 8 }}>
                  <p style={{ fontSize: 11, color: COLORS.muted, margin: 0, fontWeight: 600, textTransform: "uppercase" }}>{l}</p>
                  <p style={{ fontSize: 15, fontWeight: 700, color: c, margin: "4px 0 0" }}>{v}</p>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: COLORS.muted, marginBottom: 6 }}>
                <span>Profit Margin</span><span style={{ fontWeight: 600, color: COLORS.text }}>{margin}%</span>
              </div>
              <div style={{ height: 6, background: COLORS.border, borderRadius: 3 }}>
                <div style={{ width: `${margin}%`, height: "100%", background: margin >= 25 ? COLORS.success : COLORS.warning, borderRadius: 3 }} />
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button style={{ flex: 1, padding: "7px", borderRadius: 7, border: `1px solid ${COLORS.primary}`, background: "#fff", color: COLORS.primary, fontSize: 13, cursor: "pointer", fontWeight: 600 }}>View Details</button>
              <button style={{ flex: 1, padding: "7px", borderRadius: 7, border: "none", background: COLORS.primary, color: "#fff", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>Manage</button>
            </div>
          </Card>
        );
      })}
    </div>
  </div>
);

// ─── Page: Reports ────────────────────────────────────────────────────────────
const ReportsPage = () => (
  <div>
    <SectionHeader title="Reports & Analytics" />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
      {[
        { title: "Monthly P&L Report", desc: "Full profit & loss by franchise", icon: "📊", color: COLORS.primary },
        { title: "Salary Disbursement", desc: "Payroll breakdown & history", icon: "💼", color: COLORS.info },
        { title: "Inventory Report", desc: "Stock levels & reorder history", icon: "📦", color: COLORS.accent },
        { title: "Expense Analysis", desc: "Category-wise expense trends", icon: "💸", color: COLORS.danger },
        { title: "Attendance Summary", desc: "Staff attendance by branch", icon: "📅", color: COLORS.success },
        { title: "Franchise Comparison", desc: "Side-by-side KPI comparison", icon: "🏪", color: "#9B59B6" },
      ].map((r) => (
        <Card key={r.title} style={{ cursor: "pointer" }}>
          <div style={{ fontSize: 28, marginBottom: 12 }}>{r.icon}</div>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: COLORS.text, margin: 0 }}>{r.title}</h3>
          <p style={{ color: COLORS.muted, fontSize: 13, margin: "6px 0 14px" }}>{r.desc}</p>
          <button style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: r.color, color: "#fff", fontSize: 13, cursor: "pointer", fontWeight: 600, width: "100%" }}>Generate Report</button>
        </Card>
      ))}
    </div>
    <Card>
      <SectionHeader title="Revenue Trend — All Franchises" />
      <BarChart data={SALES} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginTop: 16 }}>
        {SALES.map((s) => (
          <div key={s.month} style={{ textAlign: "center", padding: "10px", background: COLORS.pageBg, borderRadius: 8 }}>
            <p style={{ fontSize: 12, color: COLORS.muted, margin: 0 }}>{s.month}</p>
            <p style={{ fontSize: 14, fontWeight: 700, color: COLORS.success, margin: "4px 0 2px" }}>{fmt(s.revenue)}</p>
            <p style={{ fontSize: 11, color: COLORS.danger, margin: 0 }}>{fmt(s.expenses)}</p>
          </div>
        ))}
      </div>
    </Card>
  </div>
);

// ─── Employee Dashboard ───────────────────────────────────────────────────────
const EmployeeDashboard = () => {
  const emp = EMPLOYEES[0];
  const attPct = pct(emp.attendance, emp.totalDays);
  return (
    <div>
      <Card style={{ marginBottom: 24, display: "flex", gap: 20, alignItems: "center" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: COLORS.primary + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>👤</div>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0, color: COLORS.text }}>{emp.name}</h2>
          <p style={{ color: COLORS.muted, margin: "4px 0" }}>{emp.role} · {emp.franchise}</p>
          <Badge color="green">Active Employee</Badge>
        </div>
        <div style={{ marginLeft: "auto", textAlign: "right" }}>
          <p style={{ fontSize: 12, color: COLORS.muted, margin: 0 }}>Monthly Salary</p>
          <p style={{ fontSize: 22, fontWeight: 800, color: COLORS.primary, margin: 0 }}>{fmt(emp.salary)}</p>
        </div>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        <StatCard label="Days Present" value={`${emp.attendance} / ${emp.totalDays}`} color={COLORS.success} icon="✅" />
        <StatCard label="Attendance %" value={`${attPct}%`} color={attPct >= 85 ? COLORS.success : COLORS.warning} icon="📅" />
        <StatCard label="Next Salary" value="May 31" color={COLORS.info} icon="💰" />
      </div>
    </div>
  );
};

// ─── Manager Dashboard ────────────────────────────────────────────────────────
const ManagerDashboard = () => {
  const f = FRANCHISES[0];
  const profit = f.revenue - f.expenses;
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: COLORS.text, margin: 0 }}>{f.name}</h1>
        <p style={{ color: COLORS.muted, margin: "4px 0 0" }}>Manager View — May 2025</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Revenue" value={fmt(f.revenue)} color={COLORS.success} icon="💹" />
        <StatCard label="Expenses" value={fmt(f.expenses)} color={COLORS.danger} icon="💸" />
        <StatCard label="Profit" value={fmt(profit)} color={COLORS.primary} icon="🏆" />
        <StatCard label="Staff" value={EMPLOYEES.filter((e) => e.franchise === "Anna Nagar").length} color={COLORS.info} icon="👥" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <SectionHeader title="Low Stock Alerts" />
          {INVENTORY.filter((i) => i.stock < i.minStock).map((item) => (
            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${COLORS.border}` }}>
              <span style={{ color: COLORS.text }}>{item.item}</span>
              <Badge color="red">Only {item.stock} {item.unit} left</Badge>
            </div>
          ))}
        </Card>
        <Card>
          <SectionHeader title="Pending Approvals" />
          {EXPENSES.filter((e) => !e.approved).map((exp) => (
            <div key={exp.id} style={{ padding: "10px 0", borderBottom: `1px solid ${COLORS.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: COLORS.text, fontSize: 13, fontWeight: 500 }}>{exp.description}</span>
                <span style={{ fontWeight: 700, color: COLORS.primary }}>{fmt(exp.amount)}</span>
              </div>
              <p style={{ color: COLORS.muted, fontSize: 12, margin: "2px 0 0" }}>{exp.category} · {exp.date}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [role, setRole] = useState("superadmin");
  const [page, setPage] = useState("dashboard");

  const handleRoleChange = (r) => {
    setRole(r);
    setPage("dashboard");
  };

  const renderPage = () => {
    if (role === "employee") return page === "dashboard" ? <EmployeeDashboard /> : <AttendancePage />;
    if (role === "manager") {
      if (page === "dashboard") return <ManagerDashboard />;
      if (page === "inventory") return <InventoryPage />;
      if (page === "expenses") return <ExpensesPage role={role} />;
      if (page === "attendance") return <AttendancePage />;
    }

    switch (page) {
      case "dashboard": return role === "superadmin" ? <SuperAdminDashboard /> : <ManagerDashboard />;
      case "franchises": return <FranchisesPage />;
      case "employees": return <EmployeesPage role={role} />;
      case "inventory": return <InventoryPage />;
      case "expenses": return <ExpensesPage role={role} />;
      case "attendance": return <AttendancePage />;
      case "reports": return <ReportsPage />;
      default: return <SuperAdminDashboard />;
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: COLORS.pageBg, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <Sidebar role={role} active={page} onNav={setPage} onRoleChange={handleRoleChange} />
      <main style={{ flex: 1, padding: "28px 32px", overflowY: "auto", minWidth: 0 }}>
        {/* Top bar */}
        <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", marginBottom: 24, gap: 12 }}>
          <div style={{ background: "#fff", borderRadius: 8, padding: "7px 14px", border: `1px solid ${COLORS.border}`, fontSize: 13, color: COLORS.muted }}>
            📅 Mon, May 11 2025
          </div>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: COLORS.primary, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, cursor: "pointer" }}>🔔</div>
        </div>
        {renderPage()}
      </main>
    </div>
  );
}