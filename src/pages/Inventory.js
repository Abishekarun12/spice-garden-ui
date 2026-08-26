import { useEffect, useState } from "react";
import { COLORS, fmt } from "../theme";
import { Badge, Card, StatCard, SectionHeader, Spinner, ErrorBanner } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/endpoints";
import { apiErrorMessage } from "../api/client";

const CATEGORIES = ["Protein", "Vegetable", "Grain", "Spice", "Dairy", "Oil", "Beverage", "Packaging", "Other"];

function NewItemForm({ onCreated, onCancel }) {
  const { user } = useAuth();
  const [franchises, setFranchises] = useState([]);
  const [form, setForm] = useState({ name: "", category: CATEGORIES[0], unit: "", current_stock: "", min_stock_level: "", unit_cost: "", franchise_id: user.franchise_id || "" });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Only a Super Admin (no franchise of their own) needs to pick which
  // franchise the item belongs to — everyone else is auto-scoped server-side.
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
      await api.createInventoryItem(form);
      onCreated();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to add item."));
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
          <input style={inputStyle} placeholder="Item name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select style={inputStyle} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <input style={inputStyle} placeholder="Unit (kg, L, piece...)" required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          <input style={inputStyle} type="number" min="0" step="0.01" placeholder="Unit cost (₹)" required value={form.unit_cost} onChange={(e) => setForm({ ...form, unit_cost: e.target.value })} />
          <input style={inputStyle} type="number" min="0" step="0.01" placeholder="Current stock" required value={form.current_stock} onChange={(e) => setForm({ ...form, current_stock: e.target.value })} />
          <input style={inputStyle} type="number" min="0" step="0.01" placeholder="Minimum stock level" required value={form.min_stock_level} onChange={(e) => setForm({ ...form, min_stock_level: e.target.value })} />
          {user.role === "Super Admin" && (
            <select style={inputStyle} required value={form.franchise_id} onChange={(e) => setForm({ ...form, franchise_id: e.target.value })}>
              {franchises.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={submitting} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: COLORS.primary, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            {submitting ? "Adding…" : "Add Item"}
          </button>
          <button type="button" onClick={onCancel} style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: "#fff", fontSize: 13, cursor: "pointer" }}>
            Cancel
          </button>
        </div>
      </form>
    </Card>
  );
}

export default function InventoryPage() {
  const { can } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => {
    api
      .getInventory()
      .then((res) => setItems(res.data))
      .catch((err) => setError(apiErrorMessage(err, "Failed to load inventory.")));
  };

  useEffect(load, []);

  const handleReorder = async (item) => {
    const qty = window.prompt(`Restock quantity for ${item.name} (${item.unit})?`, String(Math.max(item.min_stock_level - item.current_stock, 1)));
    if (!qty || Number(qty) <= 0) return;
    try {
      await api.updateStock(item.id, { type: "purchase", quantity: Number(qty), notes: "Reorder from dashboard" });
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to update stock."));
    }
  };

  if (error) return <ErrorBanner message={error} />;
  if (!items) return <Spinner />;

  const lowItems = items.filter((i) => i.is_low_stock ?? i.current_stock < i.min_stock_level);
  const stockValue = items.reduce((s, i) => s + Number(i.total_value ?? i.current_stock * i.unit_cost), 0);

  return (
    <div>
      <SectionHeader
        title="Inventory / Stock Management"
        action={can("inventory.create") ? (showForm ? null : "+ Add Item") : null}
        onAction={() => setShowForm(true)}
      />
      {showForm && (
        <NewItemForm
          onCreated={() => {
            setShowForm(false);
            load();
          }}
          onCancel={() => setShowForm(false)}
        />
      )}
      {lowItems.length > 0 && (
        <div style={{ background: "#FFF3CD", border: "1px solid #FFEEBA", borderRadius: 8, padding: "12px 16px", marginBottom: 20, fontSize: 14, color: "#856404", fontWeight: 600 }}>
          ⚠️ Low Stock Alert: {lowItems.map((i) => i.name).join(", ")}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Items" value={items.length} color={COLORS.info} icon="📦" />
        <StatCard label="Low Stock" value={lowItems.length} color={COLORS.warning} icon="⚠️" />
        <StatCard label="Stock Value" value={fmt(stockValue)} color={COLORS.primary} icon="💰" />
      </div>
      <Card>
        {items.length === 0 ? (
          <p style={{ color: COLORS.muted, margin: 0 }}>No inventory items yet.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
                {["Item", "Category", "In Stock", "Min Stock", "Unit Cost", "Total Value", "Status", "Actions"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isLow = item.is_low_stock ?? item.current_stock < item.min_stock_level;
                const totalVal = Number(item.total_value ?? item.current_stock * item.unit_cost);
                const stockPct = item.stock_percent ?? Math.min(100, Math.round((item.current_stock / (item.min_stock_level * 3 || 1)) * 100));
                return (
                  <tr key={item.id} style={{ borderBottom: `1px solid ${COLORS.border}`, background: isLow ? "#FFFBF0" : "transparent" }}>
                    <td style={{ padding: "12px 12px", fontWeight: 600, color: COLORS.text }}>{item.name}</td>
                    <td style={{ padding: "12px 12px" }}><Badge color="blue">{item.category}</Badge></td>
                    <td style={{ padding: "12px 12px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ fontWeight: 700, color: isLow ? COLORS.danger : COLORS.success }}>{Number(item.current_stock)}</span>
                        <div style={{ width: 60, height: 5, background: COLORS.border, borderRadius: 3 }}>
                          <div style={{ width: `${stockPct}%`, height: "100%", background: isLow ? COLORS.danger : COLORS.success, borderRadius: 3 }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "12px 12px", color: COLORS.muted }}>{Number(item.min_stock_level)} {item.unit}</td>
                    <td style={{ padding: "12px 12px", color: COLORS.text }}>₹{item.unit_cost}/{item.unit}</td>
                    <td style={{ padding: "12px 12px", fontWeight: 600 }}>{fmt(totalVal)}</td>
                    <td style={{ padding: "12px 12px" }}><Badge color={isLow ? "red" : "green"}>{isLow ? "Low Stock" : "OK"}</Badge></td>
                    <td style={{ padding: "12px 12px" }}>
                      {can("inventory.update") && (
                        <button onClick={() => handleReorder(item)} style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: `1px solid ${COLORS.primary}`, background: isLow ? COLORS.primary : "#fff", color: isLow ? "#fff" : COLORS.primary, cursor: "pointer", fontWeight: isLow ? 600 : 400 }}>
                          {isLow ? "Reorder" : "Update"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
