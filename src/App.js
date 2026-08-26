import { useState } from "react";
import { COLORS } from "./theme";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Spinner } from "./components/ui";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import FranchisesPage from "./pages/Franchises";
import EmployeesPage from "./pages/Employees";
import InventoryPage from "./pages/Inventory";
import ExpensesPage from "./pages/Expenses";
import AttendancePage from "./pages/Attendance";
import ReportsPage from "./pages/Reports";

const PAGES = {
  dashboard: Dashboard,
  franchises: FranchisesPage,
  employees: EmployeesPage,
  inventory: InventoryPage,
  expenses: ExpensesPage,
  attendance: AttendancePage,
  reports: ReportsPage,
};

function AuthenticatedApp() {
  const [page, setPage] = useState("dashboard");
  const Page = PAGES[page] || Dashboard;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: COLORS.pageBg, fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <Sidebar active={page} onNav={setPage} />
      <main style={{ flex: 1, padding: "28px 32px", overflowY: "auto", minWidth: 0 }}>
        <Page />
      </main>
    </div>
  );
}

function Root() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.pageBg }}>
        <Spinner label="Loading Spice Garden…" />
      </div>
    );
  }

  return user ? <AuthenticatedApp /> : <Login />;
}

export default function App() {
  return (
    <AuthProvider>
      <Root />
    </AuthProvider>
  );
}
