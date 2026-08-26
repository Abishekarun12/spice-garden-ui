import client from "./client";

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const login = (email, password) => client.post("/login", { email, password });
export const logout = () => client.post("/logout");
export const me = () => client.get("/me");

// ─── Users (Super Admin only — e.g. picking a franchise manager) ──────────────
export const getUsers = (params) => client.get("/users", { params });
export const createUser = (data) => client.post("/users", data);

// ─── Franchises ───────────────────────────────────────────────────────────────
export const getFranchises = () => client.get("/franchises");
export const getFranchise = (id) => client.get(`/franchises/${id}`);
export const getFranchiseDashboard = (id) => client.get(`/franchises/${id}/dashboard`);
export const createFranchise = (data) => client.post("/franchises", data);
export const updateFranchise = (id, data) => client.put(`/franchises/${id}`, data);
export const deleteFranchise = (id) => client.delete(`/franchises/${id}`);

// ─── Employees ────────────────────────────────────────────────────────────────
export const getEmployees = (params) => client.get("/employees", { params });
export const getEmployee = (id) => client.get(`/employees/${id}`);
export const createEmployee = (data) => client.post("/employees", data);
export const updateEmployee = (id, data) => client.put(`/employees/${id}`, data);
export const deleteEmployee = (id) => client.delete(`/employees/${id}`);

// ─── Inventory ────────────────────────────────────────────────────────────────
export const getInventory = () => client.get("/inventory");
export const createInventoryItem = (data) => client.post("/inventory", data);
export const updateStock = (id, data) => client.post(`/inventory/${id}/stock`, data);

// ─── Expenses ─────────────────────────────────────────────────────────────────
export const getExpenses = () => client.get("/expenses");
export const createExpense = (data) => client.post("/expenses", data);
export const approveExpense = (id) => client.post(`/expenses/${id}/approve`);
export const rejectExpense = (id, reason) => client.post(`/expenses/${id}/reject`, { reason });

// ─── Attendance ───────────────────────────────────────────────────────────────
export const getAttendance = (params) => client.get("/attendance", { params });
export const getTodayAttendance = () => client.get("/attendance/today");
export const markAttendance = (data) => client.post("/attendance", data);

// ─── Reports ──────────────────────────────────────────────────────────────────
export const getProfitLoss = (params) => client.get("/reports/profit-loss", { params });
export const getInventoryReport = () => client.get("/reports/inventory");
export const getAttendanceReport = (params) => client.get("/reports/attendance", { params });

// Export endpoints return a binary file, so the caller needs the raw blob
// rather than JSON — triggers a normal browser download.
export const downloadReport = async (format) => {
  const res = await client.get(`/reports/export/${format}`, { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `profit-loss.${format === "excel" ? "xlsx" : "pdf"}`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
