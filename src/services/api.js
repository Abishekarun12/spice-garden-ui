// src/services/api.js
// ─────────────────────────────────────────────────────────────────────────────
// Central API service — all backend calls go through here.
// Token is stored in localStorage and attached to every request.
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

// ── Token helpers ─────────────────────────────────────────────────────────────
export const getToken = () => localStorage.getItem('sg_token');
export const setToken = (token) => localStorage.setItem('sg_token', token);
export const clearToken = () => localStorage.removeItem('sg_token');
export const getUser = () => { try { return JSON.parse(localStorage.getItem('sg_user')); } catch { return null; } };
export const setUser = (user) => localStorage.setItem('sg_user', JSON.stringify(user));
export const clearUser = () => localStorage.removeItem('sg_user');

// ── Core fetch wrapper ────────────────────────────────────────────────────────
async function request(method, path, body = null, isFormData = false) {
    const headers = { Accept: 'application/json' };

    if (!isFormData) headers['Content-Type'] = 'application/json';

    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const config = { method, headers };
    if (body) config.body = isFormData ? body : JSON.stringify(body);

    const res = await fetch(`${BASE_URL}${path}`, config);

    // Handle 401 — clear auth and redirect
    if (res.status === 401) {
        clearToken();
        clearUser();
        window.location.href = '/login';
        return;
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        const error = new Error(data.message || 'Request failed');
        error.status = res.status;
        error.errors = data.errors || {};
        throw error;
    }

    return data;
}

const get = (path, params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request('GET', qs ? `${path}?${qs}` : path);
};
const post = (path, body) => request('POST', path, body);
const put = (path, body) => request('PUT', path, body);
const del = (path) => request('DELETE', path);
const postForm = (path, formData) => request('POST', path, formData, true);
const putForm = (path, formData) => request('PUT', path, formData, true);

// ═════════════════════════════════════════════════════════════════════════════
// AUTH
// ═════════════════════════════════════════════════════════════════════════════
export const authApi = {
    login: (credentials) => post('/login', credentials),
    logout: () => post('/logout'),
    me: () => get('/me'),
    updateProfile: (data) => put('/profile', data),
    changePassword: (data) => post('/change-password', data),
    forgotPassword: (email) => post('/forgot-password', { email }),
    resetPassword: (data) => post('/reset-password', data),
};

// ═════════════════════════════════════════════════════════════════════════════
// FRANCHISES
// ═════════════════════════════════════════════════════════════════════════════
export const franchiseApi = {
    getAll: (params = {}) => get('/franchises', params),
    getById: (id) => get(`/franchises/${id}`),
    create: (data) => post('/franchises', data),
    update: (id, data) => put(`/franchises/${id}`, data),
    delete: (id) => del(`/franchises/${id}`),
    getDashboard: (id) => get(`/franchises/${id}/dashboard`),
    getStats: () => get('/dashboard/stats'),
};

// ═════════════════════════════════════════════════════════════════════════════
// EMPLOYEES
// ═════════════════════════════════════════════════════════════════════════════
export const employeeApi = {
    getAll: (params = {}) => get('/employees', params),
    getById: (id) => get(`/employees/${id}`),
    create: (data) => post('/employees', data),
    update: (id, data) => put(`/employees/${id}`, data),
    delete: (id) => del(`/employees/${id}`),
};

// ═════════════════════════════════════════════════════════════════════════════
// ATTENDANCE
// ═════════════════════════════════════════════════════════════════════════════
export const attendanceApi = {
    getAll: (params = {}) => get('/attendance', params),
    create: (data) => post('/attendance', data),
    update: (id, data) => put(`/attendance/${id}`, data),
    delete: (id) => del(`/attendance/${id}`),
    getToday: (params = {}) => get('/attendance/today', params),
    getSummary: (params = {}) => get('/attendance/summary', params),
    getEmployeeMonthly: (empId, m, y) => get(`/attendance/employee/${empId}/${m}/${y}`),
};

// ═════════════════════════════════════════════════════════════════════════════
// INVENTORY
// ═════════════════════════════════════════════════════════════════════════════
export const inventoryApi = {
    getAll: (params = {}) => get('/inventory', params),
    getById: (id) => get(`/inventory/${id}`),
    create: (data) => post('/inventory', data),
    update: (id, data) => put(`/inventory/${id}`, data),
    delete: (id) => del(`/inventory/${id}`),
    updateStock: (id, data) => post(`/inventory/${id}/stock`, data),
    getHistory: (id) => get(`/inventory/${id}/history`),
    getLowStock: (params = {}) => get('/inventory/low-stock', params),
};

// ═════════════════════════════════════════════════════════════════════════════
// EXPENSES
// ═════════════════════════════════════════════════════════════════════════════
export const expenseApi = {
    getAll: (params = {}) => get('/expenses', params),
    getById: (id) => get(`/expenses/${id}`),
    create: (data) => postForm('/expenses', data),  // FormData for receipt
    update: (id, data) => putForm(`/expenses/${id}`, data),
    delete: (id) => del(`/expenses/${id}`),
    approve: (id) => post(`/expenses/${id}/approve`),
    reject: (id, reason) => post(`/expenses/${id}/reject`, { reason }),
    getCategories: () => get('/expense-categories'),
};

// ═════════════════════════════════════════════════════════════════════════════
// SALARY
// ═════════════════════════════════════════════════════════════════════════════
export const salaryApi = {
    getAll: (params = {}) => get('/salary', params),
    getById: (id) => get(`/salary/${id}`),
    create: (data) => post('/salary', data),
    update: (id, data) => put(`/salary/${id}`, data),
    generate: (data) => post('/salary/generate', data),
    markPaid: (id, payment_mode) => post(`/salary/${id}/mark-paid`, { payment_mode }),
    bulkDisburse: (ids, payment_mode) => post('/salary/bulk-disburse', { ids, payment_mode }),
};

// ═════════════════════════════════════════════════════════════════════════════
// DAILY SALES
// ═════════════════════════════════════════════════════════════════════════════
export const salesApi = {
    getAll: (params = {}) => get('/sales', params),
    getById: (id) => get(`/sales/${id}`),
    create: (data) => post('/sales', data),
    update: (id, data) => put(`/sales/${id}`, data),
    delete: (id) => del(`/sales/${id}`),
    getMonthlySummary: (params = {}) => get('/sales/monthly-summary', params),
};

// ═════════════════════════════════════════════════════════════════════════════
// REPORTS
// ═════════════════════════════════════════════════════════════════════════════
export const reportsApi = {
    getNetworkOverview: (params = {}) => get('/reports/network', params),
    getProfitLoss: (params = {}) => get('/reports/profit-loss', params),
    getSalaryReport: (m, y, params = {}) => get(`/reports/salary/${m}/${y}`, params),
    getAttendanceReport: (params = {}) => get('/reports/attendance', params),
    getInventoryReport: (params = {}) => get('/reports/inventory', params),
    getFranchiseReport: (id, params = {}) => get(`/reports/franchise/${id}`, params),
};

// ═════════════════════════════════════════════════════════════════════════════
// USERS (super admin)
// ═════════════════════════════════════════════════════════════════════════════
export const userApi = {
    getAll: (params = {}) => get('/users', params),
    create: (data) => post('/users', data),
    update: (id, data) => put(`/users/${id}`, data),
    delete: (id) => del(`/users/${id}`),
    toggleStatus: (id) => post(`/users/${id}/toggle-status`),
};