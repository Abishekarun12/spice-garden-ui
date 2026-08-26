// ─── Color palette & design tokens ───────────────────────────────────────────
export const COLORS = {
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

// ─── Role labels & nav (role name -> Sidebar entries) ────────────────────────
// Keys match the four roles exactly as seeded by the backend's RoleSeeder
// (App\Models\User::ROLES): 'Super Admin', 'Admin', 'Manager', 'Employee'.
export const NAV = {
  "Super Admin": [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "franchises", icon: "🏪", label: "Franchises" },
    { id: "employees", icon: "👥", label: "Employees" },
    { id: "inventory", icon: "📦", label: "Inventory" },
    { id: "expenses", icon: "💰", label: "Expenses" },
    { id: "attendance", icon: "📅", label: "Attendance" },
    { id: "reports", icon: "📊", label: "Reports" },
  ],
  Admin: [
    { id: "dashboard", icon: "🏠", label: "My Dashboard" },
    { id: "employees", icon: "👥", label: "My Team" },
    { id: "inventory", icon: "📦", label: "Inventory" },
    { id: "expenses", icon: "💰", label: "Expenses" },
    { id: "attendance", icon: "📅", label: "Attendance" },
    { id: "reports", icon: "📊", label: "Reports" },
  ],
  Manager: [
    { id: "dashboard", icon: "🏠", label: "Dashboard" },
    { id: "employees", icon: "👥", label: "Team" },
    { id: "inventory", icon: "📦", label: "Inventory" },
    { id: "expenses", icon: "💰", label: "Expenses" },
    { id: "attendance", icon: "📅", label: "Attendance" },
    { id: "reports", icon: "📊", label: "Reports" },
  ],
  Employee: [
    { id: "dashboard", icon: "🏠", label: "My Profile" },
    { id: "attendance", icon: "📅", label: "My Attendance" },
  ],
};

export const fmt = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
export const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);
