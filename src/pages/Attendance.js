import { useEffect, useState } from "react";
import { COLORS, pct } from "../theme";
import { Badge, Card, StatCard, SectionHeader, Spinner, ErrorBanner } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/endpoints";
import { apiErrorMessage } from "../api/client";

const STATUSES = ["present", "absent", "half_day", "on_leave"];
const today = () => new Date().toISOString().slice(0, 10);

// ─── Mark-attendance mini form (admins/managers pick a staff member; an
// employee just marks themselves) ─────────────────────────────────────────
function MarkAttendanceForm({ onMarked }) {
  const { user, can } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ employee_id: user.employee_id || "", date: today(), status: "present" });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user.role !== "Employee") {
      api.getEmployees().then((res) => {
        const list = res.data.data || res.data;
        setEmployees(list);
        setForm((f) => ({ ...f, employee_id: f.employee_id || list[0]?.id || "" }));
      });
    }
  }, [user]);

  if (!can("attendance.mark")) return null;

  const inputStyle = { padding: "9px 12px", borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13 };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await api.markAttendance(form);
      onMarked();
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to mark attendance."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card style={{ marginBottom: 20 }}>
      <SectionHeader title="Mark Attendance" />
      {error && <ErrorBanner message={error} />}
      <form onSubmit={submit} style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        {user.role !== "Employee" && (
          <select style={inputStyle} required value={form.employee_id} onChange={(e) => setForm({ ...form, employee_id: e.target.value })}>
            {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        )}
        <input style={inputStyle} type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        <select style={inputStyle} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
        </select>
        <button type="submit" disabled={submitting} style={{ padding: "9px 16px", borderRadius: 8, border: "none", background: COLORS.primary, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          {submitting ? "Saving…" : "Save"}
        </button>
      </form>
    </Card>
  );
}

// ─── Admin / Manager / Super Admin: today's roster ───────────────────────────
function TodayAttendance() {
  const [records, setRecords] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    api
      .getTodayAttendance()
      .then((res) => setRecords(res.data))
      .catch((err) => setError(apiErrorMessage(err, "Failed to load attendance.")));
  };

  useEffect(load, []);

  return (
    <div>
      <SectionHeader title="Attendance Tracker — Today" />
      <MarkAttendanceForm onMarked={load} />
      {error && <ErrorBanner message={error} />}
      {!records ? (
        <Spinner />
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
            <StatCard label="Present Today" value={records.filter((r) => ["present", "half_day"].includes(r.status)).length} color={COLORS.success} icon="✅" />
            <StatCard label="Absent Today" value={records.filter((r) => r.status === "absent").length} color={COLORS.danger} icon="❌" />
            <StatCard label="On Leave" value={records.filter((r) => r.status === "on_leave").length} color={COLORS.info} icon="📅" />
          </div>
          <Card>
            {records.length === 0 ? (
              <p style={{ color: COLORS.muted, margin: 0 }}>No attendance marked yet today.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
                    {["Employee", "Franchise", "Status", "Check In", "Check Out"].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                      <td style={{ padding: "10px 12px", fontWeight: 600, color: COLORS.text }}>{r.employee?.user?.name}</td>
                      <td style={{ padding: "10px 12px", color: COLORS.muted }}>{r.franchise?.name}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <Badge color={r.status === "present" ? "green" : r.status === "absent" ? "red" : "yellow"}>{r.status.replace("_", " ")}</Badge>
                      </td>
                      <td style={{ padding: "10px 12px", color: COLORS.muted }}>{r.check_in || "—"}</td>
                      <td style={{ padding: "10px 12px", color: COLORS.muted }}>{r.check_out || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

// ─── Employee: personal attendance history ───────────────────────────────────
function MyAttendance() {
  const [records, setRecords] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    api
      .getAttendance()
      .then((res) => setRecords(res.data))
      .catch((err) => setError(apiErrorMessage(err, "Failed to load attendance.")));
  };

  useEffect(load, []);

  if (error) return <ErrorBanner message={error} />;

  const present = records?.filter((r) => ["present", "half_day"].includes(r.status)).length || 0;
  const total = records?.length || 0;

  return (
    <div>
      <SectionHeader title="My Attendance" />
      <MarkAttendanceForm onMarked={load} />
      {!records ? (
        <Spinner />
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16, marginBottom: 24 }}>
            <StatCard label="Days Present" value={`${present} / ${total}`} color={COLORS.success} icon="✅" />
            <StatCard label="Attendance %" value={`${pct(present, total)}%`} color={COLORS.info} icon="📅" />
          </div>
          <Card>
            {total === 0 ? (
              <p style={{ color: COLORS.muted, margin: 0 }}>No attendance records yet.</p>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                <thead>
                  <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
                    {["Date", "Status", "Check In", "Check Out"].map((h) => (
                      <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                      <td style={{ padding: "10px 12px", color: COLORS.text }}>{String(r.date).slice(0, 10)}</td>
                      <td style={{ padding: "10px 12px" }}>
                        <Badge color={r.status === "present" ? "green" : r.status === "absent" ? "red" : "yellow"}>{r.status.replace("_", " ")}</Badge>
                      </td>
                      <td style={{ padding: "10px 12px", color: COLORS.muted }}>{r.check_in || "—"}</td>
                      <td style={{ padding: "10px 12px", color: COLORS.muted }}>{r.check_out || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

export default function AttendancePage() {
  const { user } = useAuth();
  return user.role === "Employee" ? <MyAttendance /> : <TodayAttendance />;
}
