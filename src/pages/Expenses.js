import { useEffect, useState } from "react";
import { COLORS, fmt } from "../theme";
import { Badge, Card, StatCard, SectionHeader, Spinner, ErrorBanner } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/endpoints";
import { apiErrorMessage } from "../api/client";

const CATEGORIES = ["Ingredients", "Salary", "Utilities", "Maintenance", "Marketing", "Rent", "Equipment", "Miscellaneous"];
const CATEGORY_COLOR = { Ingredients: "green", Salary: "blue", Utilities: "gray" };

function NewExpenseForm({ onCreated, onCancel }) {
  const { user } = useAuth();
  const [franchises, setFranchises] = useState([]);
  const [form, setForm] = useState({ category: CATEGORIES[0], description: "", amount: "", expense_date: new Date().toISOString().slice(0, 10), franchise_id: user.franchise_id || "" });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user.role === "Super Admin") {
      api.getFranchises().then((res) => {
        const list = res.data.data || res.data;
        setFranchises(list);
        setForm((f) => ({ ...f, franchise_id: f.franchise_id || list[0]?.id || "" }));
      });
    }
  }, [user]);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.createExpense(form);
      onCreated();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to add expense."));
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = { padding: "9px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13, width: "100%", boxSizing: "border-box" };

  return (
    <Card style={{ marginBottom: 20 }}>
      <form onSubmit={submit}>
        {error && <ErrorBanner message={error} />}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <select style={inputStyle} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input style={inputStyle} type="number" min="0" step="0.01" placeholder="Amount (₹)" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
          <input style={{ ...inputStyle, gridColumn: "1 / -1" }} placeholder="Description" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input style={inputStyle} type="date" required value={form.expense_date} onChange={(e) => setForm({ ...form, expense_date: e.target.value })} />
          {user.role === "Super Admin" && (
            <select style={inputStyle} required value={form.franchise_id} onChange={(e) => setForm({ ...form, franchise_id: e.target.value })}>
              {franchises.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={submitting} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: COLORS.primary, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            {submitting ? "Adding…" : "Add Expense"}
          </button>
          <button type="button" onClick={onCancel} style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: "#fff", fontSize: 13, cursor: "pointer" }}>
            Cancel
          </button>
        </div>
      </form>
    </Card>
  );
}

export default function ExpensesPage() {
  const { can } = useAuth();
  const [expenses, setExpenses] = useState(null);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    api
      .getExpenses()
      .then((res) => setExpenses(res.data.data || res.data))
      .catch((err) => setError(apiErrorMessage(err, "Failed to load expenses.")));
  };

  useEffect(load, []);

  const act = async (fn, id) => {
    try {
      await fn(id);
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Action failed."));
    }
  };

  if (error) return <ErrorBanner message={error} />;
  if (!expenses) return <Spinner />;

  const cats = ["all", ...new Set(expenses.map((e) => e.category))];
  const filtered = filter === "all" ? expenses : expenses.filter((e) => e.category === filter);
  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const pending = expenses.filter((e) => e.status === "pending").reduce((s, e) => s + Number(e.amount), 0);

  return (
    <div>
      <SectionHeader
        title="Expense Tracking"
        action={can("expenses.create") ? (showForm ? null : "+ Add Expense") : null}
        onAction={() => setShowForm(true)}
      />
      {showForm && (
        <NewExpenseForm
          onCreated={() => {
            setShowForm(false);
            load();
          }}
          onCancel={() => setShowForm(false)}
        />
      )}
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
        {filtered.length === 0 ? (
          <p style={{ color: COLORS.muted, margin: 0 }}>No expenses found.</p>
        ) : (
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
                    <Badge color={CATEGORY_COLOR[exp.category] || "yellow"}>{exp.category}</Badge>
                  </td>
                  <td style={{ padding: "12px 12px", color: COLORS.muted }}>{exp.franchise?.name}</td>
                  <td style={{ padding: "12px 12px", fontWeight: 700, color: COLORS.text }}>{fmt(exp.amount)}</td>
                  <td style={{ padding: "12px 12px", color: COLORS.muted }}>{String(exp.expense_date).slice(0, 10)}</td>
                  <td style={{ padding: "12px 12px" }}>
                    <Badge color={exp.status === "approved" ? "green" : exp.status === "rejected" ? "red" : "yellow"}>{exp.status}</Badge>
                  </td>
                  <td style={{ padding: "12px 12px" }}>
                    {exp.status === "pending" && can("expenses.approve") ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => act(api.approveExpense, exp.id)} style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: "none", background: COLORS.success, color: "#fff", cursor: "pointer", fontWeight: 600 }}>Approve</button>
                        <button onClick={() => act((id) => api.rejectExpense(id), exp.id)} style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: `1px solid ${COLORS.danger}`, background: "#fff", color: COLORS.danger, cursor: "pointer" }}>Reject</button>
                      </div>
                    ) : (
                      <span style={{ fontSize: 12, color: COLORS.muted }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
