import { useEffect, useState } from "react";
import { COLORS, fmt, pct } from "../theme";
import { Badge, Card, SectionHeader, Spinner, ErrorBanner, Modal } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/endpoints";
import { apiErrorMessage } from "../api/client";

const inputStyle = { padding: "9px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13, width: "100%", boxSizing: "border-box" };
const labelStyle = { display: "block", fontSize: 12, fontWeight: 600, color: COLORS.muted, marginBottom: 4, marginTop: 10 };

// ─── Manager picker — lists existing Admin-role users, each already tied to
// at most one franchise (see FranchiseController::assignManager on the API
// side, which keeps that invariant on every save). ───────────────────────────
function ManagerSelect({ value, onChange, currentFranchiseId }) {
  const [admins, setAdmins] = useState(null);

  useEffect(() => {
    api.getUsers({ role: "Admin" }).then((res) => setAdmins(res.data));
  }, []);

  return (
    <select style={inputStyle} value={value ?? ""} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}>
      <option value="">— No manager —</option>
      {admins === null ? (
        <option disabled>Loading…</option>
      ) : (
        admins.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
            {a.franchise_id && Number(a.franchise_id) !== Number(currentFranchiseId) ? " (currently managing another franchise)" : ""}
          </option>
        ))
      )}
    </select>
  );
}

function NewFranchiseForm({ onCreated, onCancel }) {
  const [form, setForm] = useState({ name: "", city: "", address: "", phone: "", manager_id: null });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.createFranchise(form);
      onCreated();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to create franchise."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card style={{ marginBottom: 20 }}>
      <form onSubmit={submit}>
        {error && <ErrorBanner message={error} />}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <input style={inputStyle} placeholder="Franchise name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input style={inputStyle} placeholder="City" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <input style={inputStyle} placeholder="Address (optional)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <input style={inputStyle} placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <div style={{ gridColumn: "1 / -1" }}>
            <label style={{ ...labelStyle, marginTop: 0 }}>Franchise Manager</label>
            <ManagerSelect value={form.manager_id} onChange={(id) => setForm({ ...form, manager_id: id })} />
            <p style={{ fontSize: 11, color: COLORS.muted, margin: "4px 0 0" }}>You can also assign or create a manager later from the franchise's Edit screen.</p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={submitting} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: COLORS.primary, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            {submitting ? "Creating…" : "Create Franchise"}
          </button>
          <button type="button" onClick={onCancel} style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: "#fff", fontSize: 13, cursor: "pointer" }}>
            Cancel
          </button>
        </div>
      </form>
    </Card>
  );
}

function EditFranchiseModal({ franchise, onSaved, onClose, canDelete }) {
  const [form, setForm] = useState({
    name: franchise.name || "",
    city: franchise.city || "",
    address: franchise.address || "",
    phone: franchise.phone || "",
    status: franchise.status || "active",
    opening_date: franchise.opening_date ? String(franchise.opening_date).slice(0, 10) : "",
    notes: franchise.notes || "",
    manager_id: franchise.manager_id ?? null,
  });
  const [creatingManager, setCreatingManager] = useState(false);
  const [newManager, setNewManager] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      let managerId = form.manager_id;

      if (creatingManager) {
        const { data: created } = await api.createUser({
          ...newManager,
          password_confirmation: newManager.password,
          role: "Admin",
          franchise_id: franchise.id,
        });
        managerId = created.user.id;
      }

      await api.updateFranchise(franchise.id, { ...form, manager_id: managerId });
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to save franchise."));
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete ${franchise.name}? This cannot be undone.`)) return;
    setDeleting(true);
    setError(null);
    try {
      await api.deleteFranchise(franchise.id);
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to delete franchise."));
      setDeleting(false);
    }
  };

  return (
    <Modal title={`Edit ${franchise.name}`} onClose={onClose} width={520}>
      <form onSubmit={submit}>
        {error && <ErrorBanner message={error} />}

        <label style={{ ...labelStyle, marginTop: 0 }}>Name</label>
        <input style={inputStyle} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>City</label>
            <input style={inputStyle} required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Phone</label>
            <input style={inputStyle} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
        </div>

        <label style={labelStyle}>Address</label>
        <input style={inputStyle} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Status</label>
            <select style={inputStyle} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Opening Date</label>
            <input style={inputStyle} type="date" value={form.opening_date} onChange={(e) => setForm({ ...form, opening_date: e.target.value })} />
          </div>
        </div>

        <label style={labelStyle}>Notes</label>
        <textarea style={{ ...inputStyle, minHeight: 60, fontFamily: "inherit" }} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />

        <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${COLORS.border}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
            <label style={{ ...labelStyle, marginTop: 0 }}>Franchise Manager</label>
            <button type="button" onClick={() => setCreatingManager((v) => !v)} style={{ fontSize: 12, color: COLORS.primary, background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
              {creatingManager ? "Assign existing manager instead" : "+ Create new manager"}
            </button>
          </div>

          {creatingManager ? (
            <div style={{ display: "grid", gap: 8 }}>
              <input style={inputStyle} placeholder="Manager's full name" required value={newManager.name} onChange={(e) => setNewManager({ ...newManager, name: e.target.value })} />
              <input style={inputStyle} type="email" placeholder="Email" required value={newManager.email} onChange={(e) => setNewManager({ ...newManager, email: e.target.value })} />
              <input style={inputStyle} type="password" placeholder="Password (min 8 chars)" required value={newManager.password} onChange={(e) => setNewManager({ ...newManager, password: e.target.value })} />
            </div>
          ) : (
            <ManagerSelect value={form.manager_id} onChange={(id) => setForm({ ...form, manager_id: id })} currentFranchiseId={franchise.id} />
          )}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button type="submit" disabled={submitting} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: COLORS.primary, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              {submitting ? "Saving…" : "Save Changes"}
            </button>
            <button type="button" onClick={onClose} style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: "#fff", fontSize: 13, cursor: "pointer" }}>
              Cancel
            </button>
          </div>
          {canDelete && (
            <button type="button" onClick={remove} disabled={deleting} style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${COLORS.danger}`, background: "#fff", color: COLORS.danger, fontSize: 13, cursor: "pointer" }}>
              {deleting ? "Deleting…" : "Delete Franchise"}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}

export default function FranchisesPage() {
  const { can } = useAuth();
  const [franchises, setFranchises] = useState(null);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // full franchise record, or null

  const load = () => {
    api
      .getFranchises()
      .then((res) => setFranchises(res.data.data || res.data))
      .catch((err) => setError(apiErrorMessage(err, "Failed to load franchises.")));
  };

  useEffect(load, []);

  const openEdit = async (id) => {
    try {
      const { data } = await api.getFranchise(id);
      setEditing(data);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to load franchise details."));
    }
  };

  return (
    <div>
      <SectionHeader
        title="Franchise Management"
        action={can("franchises.create") ? (showForm ? null : "+ Add Franchise") : null}
        onAction={() => setShowForm(true)}
      />
      {showForm && (
        <NewFranchiseForm
          onCreated={() => {
            setShowForm(false);
            load();
          }}
          onCancel={() => setShowForm(false)}
        />
      )}
      {editing && (
        <EditFranchiseModal
          franchise={editing}
          canDelete={can("franchises.delete")}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
      {error && <ErrorBanner message={error} />}
      {!franchises ? (
        <Spinner />
      ) : franchises.length === 0 ? (
        <Card><p style={{ color: COLORS.muted, margin: 0 }}>No franchises to show.</p></Card>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
          {franchises.map((f) => {
            const revenue = Number(f.monthly_revenue || 0);
            const expenses = Number(f.monthly_expenses || 0);
            const profit = Number(f.net_profit ?? revenue - expenses);
            const margin = pct(profit, revenue);
            return (
              <Card key={f.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.text, margin: 0 }}>{f.name}</h3>
                    <p style={{ color: COLORS.muted, margin: "4px 0 0", fontSize: 13 }}>📍 {f.city} · Manager: {f.manager || "Unassigned"}</p>
                  </div>
                  <Badge color={f.status === "active" ? "green" : "yellow"}>{f.status === "active" ? "Healthy" : "Review"}</Badge>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                  {[["Revenue", fmt(revenue), COLORS.success], ["Expenses", fmt(expenses), COLORS.danger], ["Profit", fmt(profit), COLORS.primary]].map(([l, v, c]) => (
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
                    <div style={{ width: `${Math.max(0, Math.min(100, margin))}%`, height: "100%", background: margin >= 25 ? COLORS.success : COLORS.warning, borderRadius: 3 }} />
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14 }}>
                  <p style={{ margin: 0, fontSize: 12, color: COLORS.muted }}>{f.employee_count} employee(s)</p>
                  {can("franchises.update") && (
                    <button onClick={() => openEdit(f.id)} style={{ fontSize: 12, padding: "5px 12px", borderRadius: 6, border: `1px solid ${COLORS.border}`, background: "#fff", color: COLORS.text, cursor: "pointer", fontWeight: 600 }}>
                      Edit
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
