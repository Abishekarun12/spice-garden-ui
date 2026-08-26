import { useEffect, useState } from "react";
import { COLORS, fmt } from "../theme";
import { Badge, Card, StatCard, SectionHeader, Spinner, ErrorBanner, Modal } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/endpoints";
import { apiErrorMessage } from "../api/client";

const inputStyle = { padding: "9px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13, width: "100%", boxSizing: "border-box" };
const labelStyle = { display: "block", fontSize: 12, fontWeight: 600, color: COLORS.muted, marginBottom: 4, marginTop: 10 };

// A Super Admin isn't tied to one franchise, so they need to pick which one
// a new/edited employee belongs to — everyone else is auto-scoped server-side.
function FranchiseSelect({ value, onChange }) {
  const [franchises, setFranchises] = useState(null);

  useEffect(() => {
    api.getFranchises().then((res) => setFranchises(res.data.data || res.data));
  }, []);

  return (
    <select style={inputStyle} required value={value ?? ""} onChange={(e) => onChange(Number(e.target.value))}>
      <option value="" disabled>Select franchise…</option>
      {(franchises || []).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
    </select>
  );
}

function NewEmployeeForm({ onCreated, onCancel }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", designation: "", salary: "", joined_date: "",
    aadhar_number: "", bank_account: "", ifsc_code: "", emergency_contact: "", address: "",
    franchise_id: user.franchise_id || "",
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.createEmployee(form);
      onCreated();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to add employee."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card style={{ marginBottom: 20 }}>
      <form onSubmit={submit}>
        {error && <ErrorBanner message={error} />}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
          <input style={inputStyle} placeholder="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input style={inputStyle} type="email" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input style={inputStyle} type="password" placeholder="Password (min 8 chars)" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input style={inputStyle} placeholder="Phone (optional)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <input style={inputStyle} placeholder="Designation" required value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
          <input style={inputStyle} type="number" min="0" placeholder="Monthly salary" required value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
          <input style={inputStyle} type="date" required value={form.joined_date} onChange={(e) => setForm({ ...form, joined_date: e.target.value })} />
          {user.role === "Super Admin" && <FranchiseSelect value={form.franchise_id} onChange={(id) => setForm({ ...form, franchise_id: id })} />}
          <input style={inputStyle} placeholder="Aadhar number (optional)" value={form.aadhar_number} onChange={(e) => setForm({ ...form, aadhar_number: e.target.value })} />
          <input style={inputStyle} placeholder="Bank account (optional)" value={form.bank_account} onChange={(e) => setForm({ ...form, bank_account: e.target.value })} />
          <input style={inputStyle} placeholder="IFSC code (optional)" value={form.ifsc_code} onChange={(e) => setForm({ ...form, ifsc_code: e.target.value })} />
          <input style={inputStyle} placeholder="Emergency contact (optional)" value={form.emergency_contact} onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })} />
          <input style={{ ...inputStyle, gridColumn: "1 / -1" }} placeholder="Address (optional)" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="submit" disabled={submitting} style={{ padding: "8px 16px", borderRadius: 8, border: "none", background: COLORS.primary, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            {submitting ? "Adding…" : "Add Employee"}
          </button>
          <button type="button" onClick={onCancel} style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: "#fff", fontSize: 13, cursor: "pointer" }}>
            Cancel
          </button>
        </div>
      </form>
    </Card>
  );
}

function EditEmployeeModal({ employee, onSaved, onClose, canDelete }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: employee.name || "",
    email: employee.email || "",
    password: "",
    phone: employee.phone || "",
    designation: employee.designation || "",
    salary: employee.salary ?? "",
    joined_date: employee.joined_date ? String(employee.joined_date).slice(0, 10) : "",
    aadhar_number: employee.aadhar_number || "",
    bank_account: employee.bank_account || "",
    ifsc_code: employee.ifsc_code || "",
    emergency_contact: employee.emergency_contact || "",
    address: employee.address || "",
    status: employee.status || "active",
    franchise_id: employee.franchise_id || "",
  });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password; // leave the password unchanged
      await api.updateEmployee(employee.id, payload);
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to save employee."));
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Remove ${employee.name}?`)) return;
    setDeleting(true);
    setError(null);
    try {
      await api.deleteEmployee(employee.id);
      onSaved();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to remove employee."));
      setDeleting(false);
    }
  };

  return (
    <Modal title={`Edit ${employee.name}`} onClose={onClose} width={560}>
      <form onSubmit={submit}>
        {error && <ErrorBanner message={error} />}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={{ ...labelStyle, marginTop: 0 }}>Name</label>
            <input style={inputStyle} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label style={{ ...labelStyle, marginTop: 0 }}>Email</label>
            <input style={inputStyle} type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Phone</label>
            <input style={inputStyle} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>New Password (leave blank to keep current)</label>
            <input style={inputStyle} type="password" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Designation</label>
            <input style={inputStyle} required value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Monthly Salary</label>
            <input style={inputStyle} type="number" min="0" required value={form.salary} onChange={(e) => setForm({ ...form, salary: e.target.value })} />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Joined Date</label>
            <input style={inputStyle} type="date" required value={form.joined_date} onChange={(e) => setForm({ ...form, joined_date: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Status</label>
            <select style={inputStyle} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="on_leave">On Leave</option>
              <option value="terminated">Terminated</option>
            </select>
          </div>
        </div>

        {user.role === "Super Admin" && (
          <>
            <label style={labelStyle}>Franchise</label>
            <FranchiseSelect value={form.franchise_id} onChange={(id) => setForm({ ...form, franchise_id: id })} />
          </>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Aadhar Number</label>
            <input style={inputStyle} value={form.aadhar_number} onChange={(e) => setForm({ ...form, aadhar_number: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Emergency Contact</label>
            <input style={inputStyle} value={form.emergency_contact} onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })} />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Bank Account</label>
            <input style={inputStyle} value={form.bank_account} onChange={(e) => setForm({ ...form, bank_account: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>IFSC Code</label>
            <input style={inputStyle} value={form.ifsc_code} onChange={(e) => setForm({ ...form, ifsc_code: e.target.value })} />
          </div>
        </div>

        <label style={labelStyle}>Address</label>
        <input style={inputStyle} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />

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
              {deleting ? "Removing…" : "Remove Employee"}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}

export default function EmployeesPage() {
  const { can } = useAuth();
  const [employees, setEmployees] = useState(null);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    api
      .getEmployees()
      .then((res) => setEmployees(res.data.data || res.data))
      .catch((err) => setError(apiErrorMessage(err, "Failed to load employees.")));
  };

  useEffect(load, []);

  const openEdit = async (id) => {
    try {
      const { data } = await api.getEmployee(id);
      setEditing(data.data || data);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to load employee details."));
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm("Remove this employee?")) return;
    try {
      await api.deleteEmployee(id);
      load();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to remove employee."));
    }
  };

  if (error) return <ErrorBanner message={error} />;
  if (!employees) return <Spinner />;

  const filtered = employees.filter(
    (e) =>
      e.name?.toLowerCase().includes(search.toLowerCase()) ||
      e.designation?.toLowerCase().includes(search.toLowerCase())
  );
  const totalSalary = employees.reduce((s, e) => s + Number(e.salary || 0), 0);
  const avgAttendance = employees.length
    ? Math.round(employees.reduce((s, e) => s + Number(e.attendance_pct || 0), 0) / employees.length)
    : 0;

  return (
    <div>
      <SectionHeader
        title="Employee Management"
        action={can("employees.create") ? (showForm ? null : "+ Add Employee") : null}
        onAction={() => setShowForm(true)}
      />
      {showForm && (
        <NewEmployeeForm
          onCreated={() => {
            setShowForm(false);
            load();
          }}
          onCancel={() => setShowForm(false)}
        />
      )}
      {editing && (
        <EditEmployeeModal
          employee={editing}
          canDelete={can("employees.delete")}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <StatCard label="Total Staff" value={employees.length} color={COLORS.info} icon="👥" />
        <StatCard label="Monthly Payroll" value={fmt(totalSalary)} color={COLORS.primary} icon="💼" />
        <StatCard label="Avg Attendance" value={`${avgAttendance}%`} color={COLORS.success} icon="✅" />
      </div>
      <Card>
        <div style={{ marginBottom: 16 }}>
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employees..." style={{ padding: "9px 14px", borderRadius: 8, border: `1px solid ${COLORS.border}`, width: 280, fontSize: 14, color: COLORS.text }} />
        </div>
        {filtered.length === 0 ? (
          <p style={{ color: COLORS.muted, margin: 0 }}>No employees found.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
                {["Name", "Designation", "Franchise", "Salary", "Attendance", "Status", "Actions"].map((h) => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp) => {
                const attPct = Math.round(Number(emp.attendance_pct || 0));
                return (
                  <tr key={emp.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                    <td style={{ padding: "12px 12px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: "50%", background: COLORS.primary + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>👤</div>
                        <span style={{ fontWeight: 600, color: COLORS.text }}>{emp.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: "12px 12px" }}><Badge color="blue">{emp.designation}</Badge></td>
                    <td style={{ padding: "12px 12px", color: COLORS.muted }}>{emp.franchise_name}</td>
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
                        {can("employees.update") && (
                          <button onClick={() => openEdit(emp.id)} style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: `1px solid ${COLORS.border}`, background: "#fff", cursor: "pointer", color: COLORS.text }}>Edit</button>
                        )}
                        {can("employees.delete") && (
                          <button onClick={() => handleRemove(emp.id)} style={{ fontSize: 12, padding: "4px 10px", borderRadius: 6, border: `1px solid ${COLORS.danger}`, background: "#fff", cursor: "pointer", color: COLORS.danger }}>Remove</button>
                        )}
                      </div>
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
