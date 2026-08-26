import { useEffect, useState } from "react";
import { COLORS, fmt } from "../theme";
import { Card, SectionHeader, Spinner, ErrorBanner, Badge } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import * as api from "../api/endpoints";
import { apiErrorMessage } from "../api/client";

const TABS = [
  { id: "profit-loss", label: "Profit & Loss", icon: "📊" },
  { id: "inventory", label: "Inventory", icon: "📦" },
  { id: "attendance", label: "Attendance", icon: "📅" },
];

function ProfitLossTab() {
  const { can } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(null);

  useEffect(() => {
    api.getProfitLoss().then((res) => setData(res.data)).catch((err) => setError(apiErrorMessage(err, "Failed to load report.")));
  }, []);

  const download = async (format) => {
    setDownloading(format);
    try {
      await api.downloadReport(format);
    } catch (err) {
      setError(apiErrorMessage(err, "Failed to export report."));
    } finally {
      setDownloading(null);
    }
  };

  if (error) return <ErrorBanner message={error} />;
  if (!data) return <Spinner />;

  return (
    <Card>
      <SectionHeader title={`Profit & Loss — ${data.period}`} />
      {can("reports.export") && (
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <button onClick={() => download("excel")} disabled={downloading} style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: "#fff", fontSize: 13, cursor: "pointer" }}>
            {downloading === "excel" ? "Preparing…" : "⬇ Export Excel"}
          </button>
          <button onClick={() => download("pdf")} disabled={downloading} style={{ padding: "7px 14px", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: "#fff", fontSize: 13, cursor: "pointer" }}>
            {downloading === "pdf" ? "Preparing…" : "⬇ Export PDF"}
          </button>
        </div>
      )}
      {data.franchises.length === 0 ? (
        <p style={{ color: COLORS.muted, margin: 0 }}>No data for this period.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              {["Franchise", "Revenue", "Expenses", "Salaries", "Gross Profit", "Margin"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.franchises.map((f, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "10px 12px", fontWeight: 600, color: COLORS.text }}>{f.franchise}</td>
                <td style={{ padding: "10px 12px", color: COLORS.success }}>{fmt(f.revenue)}</td>
                <td style={{ padding: "10px 12px", color: COLORS.danger }}>{fmt(f.expenses)}</td>
                <td style={{ padding: "10px 12px", color: COLORS.muted }}>{fmt(f.salaries)}</td>
                <td style={{ padding: "10px 12px", fontWeight: 700, color: f.gross_profit >= 0 ? COLORS.success : COLORS.danger }}>{fmt(f.gross_profit)}</td>
                <td style={{ padding: "10px 12px", color: COLORS.text }}>{f.margin_pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}

function InventoryTab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getInventoryReport().then((res) => setData(res.data)).catch((err) => setError(apiErrorMessage(err, "Failed to load report.")));
  }, []);

  if (error) return <ErrorBanner message={error} />;
  if (!data) return <Spinner />;

  return (
    <Card>
      <SectionHeader title="Inventory Report" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
        {[["Total Items", data.total_items], ["Low Stock", data.low_stock_count], ["Stock Value", fmt(data.total_value)]].map(([l, v]) => (
          <div key={l} style={{ textAlign: "center", padding: "10px 8px", background: COLORS.pageBg, borderRadius: 8 }}>
            <p style={{ fontSize: 11, color: COLORS.muted, margin: 0, fontWeight: 600, textTransform: "uppercase" }}>{l}</p>
            <p style={{ fontSize: 16, fontWeight: 700, color: COLORS.text, margin: "4px 0 0" }}>{v}</p>
          </div>
        ))}
      </div>
      {data.items.length === 0 ? (
        <p style={{ color: COLORS.muted, margin: 0 }}>No inventory items yet.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              {["Item", "Category", "Franchise", "Stock", "Value", "Status"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.items.map((item) => (
              <tr key={item.id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "10px 12px", fontWeight: 600, color: COLORS.text }}>{item.name}</td>
                <td style={{ padding: "10px 12px", color: COLORS.muted }}>{item.category}</td>
                <td style={{ padding: "10px 12px", color: COLORS.muted }}>{item.franchise?.name}</td>
                <td style={{ padding: "10px 12px", color: COLORS.text }}>{Number(item.current_stock)} {item.unit}</td>
                <td style={{ padding: "10px 12px", fontWeight: 600 }}>{fmt(item.total_value)}</td>
                <td style={{ padding: "10px 12px" }}><Badge color={item.is_low_stock ? "red" : "green"}>{item.is_low_stock ? "Low Stock" : "OK"}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}

function AttendanceTab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.getAttendanceReport().then((res) => setData(res.data)).catch((err) => setError(apiErrorMessage(err, "Failed to load report.")));
  }, []);

  if (error) return <ErrorBanner message={error} />;
  if (!data) return <Spinner />;

  return (
    <Card>
      <SectionHeader title={`Attendance Summary — ${data.period}`} />
      {data.employees.length === 0 ? (
        <p style={{ color: COLORS.muted, margin: 0 }}>No employees to report on.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${COLORS.border}` }}>
              {["Employee", "Present", "Absent", "Half Days", "On Leave", "Total"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "8px 12px", color: COLORS.muted, fontWeight: 600, fontSize: 12, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.employees.map((e) => (
              <tr key={e.employee_id} style={{ borderBottom: `1px solid ${COLORS.border}` }}>
                <td style={{ padding: "10px 12px", fontWeight: 600, color: COLORS.text }}>{e.employee}</td>
                <td style={{ padding: "10px 12px", color: COLORS.success }}>{e.present}</td>
                <td style={{ padding: "10px 12px", color: COLORS.danger }}>{e.absent}</td>
                <td style={{ padding: "10px 12px", color: COLORS.warning }}>{e.half_days}</td>
                <td style={{ padding: "10px 12px", color: COLORS.info }}>{e.on_leave}</td>
                <td style={{ padding: "10px 12px", fontWeight: 700, color: COLORS.text }}>{e.total_days}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  );
}

export default function ReportsPage() {
  const [tab, setTab] = useState("profit-loss");

  return (
    <div>
      <SectionHeader title="Reports & Analytics" />
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{ padding: "8px 16px", borderRadius: 8, border: `1px solid ${tab === t.id ? COLORS.primary : COLORS.border}`, background: tab === t.id ? COLORS.primary : "#fff", color: tab === t.id ? "#fff" : COLORS.text, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>
      {tab === "profit-loss" && <ProfitLossTab />}
      {tab === "inventory" && <InventoryTab />}
      {tab === "attendance" && <AttendanceTab />}
    </div>
  );
}
