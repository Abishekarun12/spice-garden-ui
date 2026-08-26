import { useEffect, useState } from "react";
import { COLORS, fmt, pct } from "../theme";
import { Badge, Card, StatCard, SectionHeader, BarChart, DonutChart, Spinner, ErrorBanner } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/endpoints";
import { apiErrorMessage } from "../api/client";

const EXPENSE_COLORS = [COLORS.primary, COLORS.accent, COLORS.info, COLORS.success, "#9B59B6", "#95A5A6"];

function expenseBreakdown(expenses) {
  const byCategory = {};
  let total = 0;
  for (const e of expenses) {
    const amt = Number(e.amount) || 0;
    byCategory[e.category] = (byCategory[e.category] || 0) + amt;
    total += amt;
  }
  return Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([label, amount], i) => ({
      label,
      pct: total > 0 ? Math.round((amount / total) * 100) : 0,
      color: EXPENSE_COLORS[i % EXPENSE_COLORS.length],
    }));
}

// ─── Super Admin: network-wide overview ──────────────────────────────────────
function SuperAdminDashboard() {
  const [franchises, setFranchises] = useState(null);
  const [expenses, setExpenses] = useState(null);
  const [lowStockCount, setLowStockCount] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([api.getFranchises(), api.getExpenses(), api.getInventory()])
      .then(([fRes, eRes, iRes]) => {
        setFranchises(fRes.data.data || fRes.data);
        setExpenses(eRes.data.data || eRes.data);
        setLowStockCount((iRes.data || []).filter((i) => i.is_low_stock ?? i.current_stock < i.min_stock_level).length);
      })
      .catch((err) => setError(apiErrorMessage(err, "Failed to load the dashboard.")));
  }, []);

  if (error) return <ErrorBanner message={error} />;
  if (!franchises || !expenses) return <Spinner />;

  const totalRevenue = franchises.reduce((s, f) => s + Number(f.monthly_revenue || 0), 0);
  const totalExpenses = franchises.reduce((s, f) => s + Number(f.monthly_expenses || 0), 0);
  const netProfit = totalRevenue - totalExpenses;
  const pendingExpenses = expenses.filter((e) => e.status === "pending").length;
  const expSegments = expenseBreakdown(expenses);
  // BarChart keys bars by `month`, so this must be unique per franchise —
  // `city` collides whenever two franchises share a city (e.g. two in Chennai).
  const franchiseBars = franchises.map((f) => ({ month: f.name.replace(/^Spice Garden - /, ""), revenue: Number(f.monthly_revenue || 0), expenses: Number(f.monthly_expenses || 0) }));

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: COLORS.text, margin: 0 }}>Overview Dashboard</h1>
        <p style={{ color: COLORS.muted, margin: "4px 0 0", fontSize: 14 }}>All Franchise Network — this month</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Revenue" value={fmt(totalRevenue)} sub="This month" color={COLORS.success} icon="💹" />
        <StatCard label="Total Expenses" value={fmt(totalExpenses)} sub="This month" color={COLORS.danger} icon="💸" />
        <StatCard label="Net Profit" value={fmt(netProfit)} sub={`Margin ${pct(netProfit, totalRevenue)}%`} color={COLORS.primary} icon="🏆" />
        <StatCard label="Active Franchises" value={franchises.length} sub={`${lowStockCount} low stock alerts`} color={COLORS.accent} icon="🏪" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 24 }}>
        <Card>
          <SectionHeader title="Revenue vs Expenses by Franchise" />
          <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: COLORS.muted }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: COLORS.primary, display: "inline-block" }} /> Revenue
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: COLORS.muted }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: "#FDE8E8", display: "inline-block" }} /> Expenses
            </span>
          </div>
          {franchiseBars.length > 0 ? <BarChart data={franchiseBars} /> : <p style={{ color: COLORS.muted, fontSize: 13 }}>No franchise data yet.</p>}
        </Card>
        <Card>
          <SectionHeader title="Expense Breakdown" />
          {expSegments.length > 0 ? (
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
          ) : (
            <p style={{ color: COLORS.muted, fontSize: 13 }}>No expenses recorded yet.</p>
          )}
        </Card>
      </div>
      <Card>
        <SectionHeader title="Franchise Performance" />
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              {["Franchise", "City", "Manager", "Revenue", "Expenses", "Profit", "Status"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {franchises.map((f) => {
              const profit = Number(f.net_profit ?? (f.monthly_revenue - f.monthly_expenses));
              return (
                <tr key={f.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                  <td style={{ padding: "12px 12px", fontWeight: 600, color: COLORS.text }}>{f.name}</td>
                  <td style={{ padding: "12px 12px", color: COLORS.muted }}>{f.city}</td>
                  <td style={{ padding: "12px 12px", color: COLORS.text }}>{f.manager || "—"}</td>
                  <td style={{ padding: "12px 12px", color: COLORS.success, fontWeight: 600 }}>{fmt(f.monthly_revenue)}</td>
                  <td style={{ padding: "12px 12px", color: COLORS.danger }}>{fmt(f.monthly_expenses)}</td>
                  <td style={{ padding: "12px 12px", fontWeight: 700, color: profit >= 0 ? COLORS.success : COLORS.danger }}>{fmt(profit)}</td>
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
}

// ─── Admin / Manager: single-franchise view ──────────────────────────────────
function FranchiseDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.franchise_id) {
      setError("Your account isn't assigned to a franchise yet.");
      return;
    }
    api
      .getFranchiseDashboard(user.franchise_id)
      .then((res) => setData(res.data))
      .catch((err) => setError(apiErrorMessage(err, "Failed to load the dashboard.")));
  }, [user]);

  if (error) return <ErrorBanner message={error} />;
  if (!data) return <Spinner />;

  const profit = Number(data.net_profit || 0);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: COLORS.text, margin: 0 }}>{data.franchise?.name}</h1>
        <p style={{ color: COLORS.muted, margin: "4px 0 0" }}>{user.role} View — this month</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Revenue" value={fmt(data.monthly_revenue)} color={COLORS.success} icon="💹" />
        <StatCard label="Expenses" value={fmt(data.monthly_expenses)} color={COLORS.danger} icon="💸" />
        <StatCard label="Profit" value={fmt(profit)} color={COLORS.primary} icon="🏆" />
        <StatCard label="Staff" value={data.staff_count} color={COLORS.info} icon="👥" />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <SectionHeader title="Low Stock Alerts" />
          {data.low_stock_items?.length ? (
            data.low_stock_items.map((item) => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                <span style={{ color: COLORS.text }}>{item.name}</span>
                <Badge color="red">Only {item.current_stock} {item.unit} left</Badge>
              </div>
            ))
          ) : (
            <p style={{ color: COLORS.muted, fontSize: 13 }}>Stock levels are healthy.</p>
          )}
        </Card>
        <Card>
          <SectionHeader title="Pending Approvals" />
          {data.pending_expenses > 0 ? (
            <p style={{ color: COLORS.text, fontSize: 14 }}>
              <strong>{data.pending_expenses}</strong> expense(s) waiting for approval. See the Expenses tab.
            </p>
          ) : (
            <p style={{ color: COLORS.muted, fontSize: 13 }}>Nothing pending approval.</p>
          )}
          <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${COLORS.border}`, display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: COLORS.muted, fontSize: 13 }}>Present today</span>
            <span style={{ fontWeight: 700, color: COLORS.text }}>{data.today_attendance} / {data.staff_count}</span>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ─── Employee: personal profile & attendance ─────────────────────────────────
function EmployeeDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .getAttendance()
      .then((res) => {
        const records = res.data || [];
        const now = new Date();
        const thisMonth = records.filter((r) => {
          const d = new Date(r.date);
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });
        const present = thisMonth.filter((r) => ["present", "half_day"].includes(r.status)).length;
        setSummary({ present, total: thisMonth.length });
      })
      .catch((err) => setError(apiErrorMessage(err, "Failed to load attendance.")));
  }, []);

  if (error) return <ErrorBanner message={error} />;

  const attPct = summary ? pct(summary.present, summary.total) : 0;

  return (
    <div>
      <Card style={{ marginBottom: 24, display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: COLORS.primary + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>👤</div>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, margin: 0, color: COLORS.text }}>{user.name}</h2>
          <p style={{ color: COLORS.muted, margin: "4px 0" }}>{user.role} · {user.franchise?.name || "Unassigned"}</p>
          <Badge color={user.status === "active" ? "green" : "yellow"}>{user.status === "active" ? "Active Employee" : user.status}</Badge>
        </div>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
        <StatCard label="Days Present (this month)" value={summary ? `${summary.present} / ${summary.total}` : "—"} color={COLORS.success} icon="✅" />
        <StatCard label="Attendance %" value={summary ? `${attPct}%` : "—"} color={attPct >= 85 ? COLORS.success : COLORS.warning} icon="📅" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  if (user.role === "Super Admin") return <SuperAdminDashboard />;
  if (user.role === "Employee") return <EmployeeDashboard />;
  return <FranchiseDashboard />;
}
