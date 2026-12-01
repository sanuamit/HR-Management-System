import { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  CalendarDays,
  Wallet,
  Building2,
  LogOut,
  Search,
  Bell,
  Menu,
  X,
  Plus,
  Check,
  XCircle,
  Clock3,
  BriefcaseBusiness,
  TrendingUp,
  ShieldCheck,
  ChevronDown,
  RefreshCw,
} from "lucide-react";
import api from "./api";

const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);
const dateText = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";
const today = () => new Date().toISOString().slice(0, 10);
const navItems = [
  ["Dashboard", "dashboard", LayoutDashboard],
  ["Employees", "employees", Users],
  ["Attendance", "attendance", CalendarCheck],
  ["Leave Requests", "leaves", CalendarDays],
  ["Payroll", "payroll", Wallet],
  ["Departments", "departments", Building2],
];

function App() {
  const [token, setToken] = useState(localStorage.getItem("hr_token"));
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("hr_user") || "null"),
  );
  const [page, setPage] = useState("dashboard");
  const [data, setData] = useState({
    employees: [],
    attendance: [],
    leaves: [],
    payroll: [],
    departments: [],
    stats: {},
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modal, setModal] = useState("");
  const [form, setForm] = useState({});
  const navigate = useNavigate();

  const isHR = user && ["ADMIN", "HR"].includes(user.role);
  const canManage = isHR;
  const filteredEmployees = useMemo(
    () =>
      data.employees.filter((e) =>
        `${e.name} ${e.employeeId} ${e.email} ${e.designation}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [data.employees, query],
  );

  async function loadData() {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const endpoints = [
        "employees",
        "attendance",
        "leaves",
        "payroll",
        "departments",
        "dashboard",
      ];
      const results = await Promise.all(endpoints.map((x) => api.get(`/${x}`)));
      setData({
        employees: results[0].data,
        attendance: results[1].data,
        leaves: results[2].data,
        payroll: results[3].data,
        departments: results[4].data,
        stats: results[5].data,
      });
    } catch (e) {
      setError(
        e.response?.data?.message ||
          "Could not load data. Check your API and database.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadData();
  }, [token]);

  async function login(email, password) {
    setError("");
    try {
      const { data: result } = await api.post("/auth/login", {
        email,
        password,
      });
      localStorage.setItem("hr_token", result.token);
      localStorage.setItem("hr_user", JSON.stringify(result.user));
      setToken(result.token);
      setUser(result.user);
    } catch (e) {
      setError(e.response?.data?.message || "Login failed");
    }
  }
  function logout() {
    localStorage.removeItem("hr_token");
    localStorage.removeItem("hr_user");
    setToken(null);
    setUser(null);
    setData({
      employees: [],
      attendance: [],
      leaves: [],
      payroll: [],
      departments: [],
      stats: {},
    });
  }
  async function submitForm(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      if (modal === "employee") await api.post("/employees", form);
      if (modal === "department") await api.post("/departments", form);
      if (modal === "attendance") await api.post("/attendance", form);
      if (modal === "leave") await api.post("/leaves", form);
      if (modal === "payroll") await api.post("/payroll", form);
      setModal("");
      setForm({});
      setNotice("Saved successfully.");
      await loadData();
    } catch (e) {
      setError(e.response?.data?.message || "Could not save record");
    }
  }
  async function changeStatus(type, id, status) {
    try {
      await api.patch(`/${type}/${id}/status`, { status });
      setNotice(`Request updated: ${status}`);
      await loadData();
    } catch (e) {
      setError(e.response?.data?.message || "Update failed");
    }
  }
  async function deleteEmployee(id) {
    if (!confirm("Delete this employee and their login account?")) return;
    try {
      await api.delete(`/employees/${id}`);
      setNotice("Employee deleted.");
      await loadData();
    } catch (e) {
      setError(e.response?.data?.message || "Delete failed");
    }
  }

  if (!token) return <Login onLogin={login} error={error} />;
  const title = navItems.find((x) => x[1] === page)?.[0] || "Dashboard";
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <BriefcaseBusiness size={21} />
          </div>
          <div>
            <b>PeopleDesk</b>
            <small>HR MANAGEMENT</small>
          </div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)}>
            <X size={19} />
          </button>
        </div>
        <div className="workspace">
          <div className="workspace-avatar">PD</div>
          <div>
            <b>PeopleDesk Inc.</b>
            <small>Workspace</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <p className="nav-label">WORKSPACE</p>
        <nav>
          {navItems.map(([label, key, Icon]) => (
            <button
              key={key}
              className={`nav-link ${page === key ? "active" : ""}`}
              onClick={() => {
                setPage(key);
                setMobileOpen(false);
                setQuery("");
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
              {key === "leaves" && data.stats.pendingLeaves > 0 && (
                <em>{data.stats.pendingLeaves}</em>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <ShieldCheck size={18} />
            </div>
            <b>Need assistance?</b>
            <p>Contact your system administrator for support.</p>
          </div>
          <div className="profile-mini">
            <div className="avatar">{user?.name?.[0] || "A"}</div>
            <div className="profile-text">
              <b>{user?.name}</b>
              <small>{user?.role}</small>
            </div>
            <button title="Sign out" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      {mobileOpen && (
        <div className="scrim" onClick={() => setMobileOpen(false)} />
      )}
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)}>
            <Menu />
          </button>
          <div className="breadcrumb">
            Workspace <span>/</span> <b>{title}</b>
          </div>
          <div className="top-actions">
            <div className="top-date">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </div>
            <button className="icon-button" onClick={loadData} title="Refresh">
              <RefreshCw size={17} />
            </button>
            <div className="top-user">
              <div className="avatar">{user?.name?.[0]}</div>
              <div>
                <b>{user?.name}</b>
                <small>{user?.role}</small>
              </div>
            </div>
          </div>
        </header>
        <section className="page-content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">PEOPLEDESK / {title.toUpperCase()}</p>
              <h1>
                {page === "dashboard"
                  ? "Good morning, " +
                    (user?.name?.split(" ")[0] || "there") +
                    " 👋"
                  : title}
              </h1>
              <p className="subheading">
                {page === "dashboard"
                  ? "Here’s what’s happening across your organization today."
                  : `Manage your organization's ${title.toLowerCase()} records.`}
              </p>
            </div>
            <div className="heading-actions">
              {canManage && (
                <button
                  className="primary-btn"
                  onClick={() => {
                    setError("");
                    setForm({
                      date: today(),
                      month: today().slice(0, 7),
                      status: "Present",
                    });
                    setModal(
                      {
                        employees: "employee",
                        departments: "department",
                        attendance: "attendance",
                        leaves: "leave",
                        payroll: "payroll",
                      }[page] || "",
                    );
                  }}
                >
                  <Plus size={17} />{" "}
                  {{
                    employees: "Add employee",
                    departments: "Add department",
                    attendance: "Mark attendance",
                    leaves: "New leave",
                    payroll: "Add payroll",
                  }[page] || "Add new"}
                </button>
              )}
            </div>
          </div>
          {error && (
            <div className="alert error-alert">
              {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}
          {notice && (
            <div className="alert success-alert">
              {notice}
              <button onClick={() => setNotice("")}>×</button>
            </div>
          )}
          {loading && <div className="loading-line">Refreshing workspace…</div>}
          {page === "dashboard" && (
            <Dashboard
              stats={data.stats}
              employees={data.employees}
              leaves={data.leaves}
              attendance={data.attendance}
              setPage={setPage}
            />
          )}
          {page === "employees" && (
            <Employees
              rows={filteredEmployees}
              query={query}
              setQuery={setQuery}
              canManage={canManage}
              isAdmin={user?.role === "ADMIN"}
              onDelete={deleteEmployee}
            />
          )}
          {page === "attendance" && (
            <Attendance rows={data.attendance} employees={data.employees} />
          )}
          {page === "leaves" && (
            <Leaves
              rows={data.leaves}
              canManage={canManage}
              onStatus={changeStatus}
            />
          )}
          {page === "payroll" && <Payroll rows={data.payroll} />}
          {page === "departments" && <Departments rows={data.departments} />}
        </section>
        {modal && (
          <Modal
            title={
              {
                employee: "Add new employee",
                department: "Create department",
                attendance: "Mark attendance",
                leave: "Create leave request",
                payroll: "Create payroll record",
              }[modal]
            }
            onClose={() => setModal("")}
            onSubmit={submitForm}
          >
            {modal === "employee" && (
              <>
                <Field
                  label="Employee ID"
                  name="employeeId"
                  form={form}
                  setForm={setForm}
                  required
                />
                <Field
                  label="Full name"
                  name="name"
                  form={form}
                  setForm={setForm}
                  required
                />
                <Field
                  label="Email address"
                  name="email"
                  type="email"
                  form={form}
                  setForm={setForm}
                  required
                />
                <Field
                  label="Phone"
                  name="phone"
                  form={form}
                  setForm={setForm}
                />
                <Field
                  label="Designation"
                  name="designation"
                  form={form}
                  setForm={setForm}
                />
                <SelectField
                  label="Department"
                  name="department"
                  form={form}
                  setForm={setForm}
                  options={data.departments.map((d) => [d._id, d.name])}
                />
                <Field
                  label="Joining date"
                  name="joiningDate"
                  type="date"
                  form={form}
                  setForm={setForm}
                />
                <Field
                  label="Initial password"
                  name="password"
                  type="password"
                  placeholder="Default: Welcome@123"
                  form={form}
                  setForm={setForm}
                />
              </>
            )}
            {modal === "department" && (
              <>
                <Field
                  label="Department name"
                  name="name"
                  form={form}
                  setForm={setForm}
                  required
                />
                <Field
                  label="Description"
                  name="description"
                  form={form}
                  setForm={setForm}
                />
              </>
            )}
            {modal === "attendance" && (
              <>
                <SelectField
                  label="Employee"
                  name="employee"
                  form={form}
                  setForm={setForm}
                  options={data.employees.map((e) => [
                    e._id,
                    `${e.name} (${e.employeeId})`,
                  ])}
                />
                <Field
                  label="Date"
                  name="date"
                  type="date"
                  form={form}
                  setForm={setForm}
                  required
                />
                <Field
                  label="Check-in"
                  name="checkIn"
                  type="time"
                  form={form}
                  setForm={setForm}
                />
                <Field
                  label="Check-out"
                  name="checkOut"
                  type="time"
                  form={form}
                  setForm={setForm}
                />
                <SelectField
                  label="Status"
                  name="status"
                  form={form}
                  setForm={setForm}
                  options={["Present", "Absent", "Late", "Half Day"].map(
                    (x) => [x, x],
                  )}
                />
              </>
            )}
            {modal === "leave" && (
              <>
                <SelectField
                  label="Employee"
                  name="employee"
                  form={form}
                  setForm={setForm}
                  options={data.employees.map((e) => [e._id, e.name])}
                />
                <SelectField
                  label="Leave type"
                  name="leaveType"
                  form={form}
                  setForm={setForm}
                  options={[
                    "Casual Leave",
                    "Sick Leave",
                    "Earned Leave",
                    "Unpaid Leave",
                  ].map((x) => [x, x])}
                />
                <Field
                  label="From date"
                  name="fromDate"
                  type="date"
                  form={form}
                  setForm={setForm}
                  required
                />
                <Field
                  label="To date"
                  name="toDate"
                  type="date"
                  form={form}
                  setForm={setForm}
                  required
                />
                <Field
                  label="Reason"
                  name="reason"
                  form={form}
                  setForm={setForm}
                  required
                />
              </>
            )}
            {modal === "payroll" && (
              <>
                <SelectField
                  label="Employee"
                  name="employee"
                  form={form}
                  setForm={setForm}
                  options={data.employees.map((e) => [e._id, e.name])}
                />
                <Field
                  label="Payroll month"
                  name="month"
                  type="month"
                  form={form}
                  setForm={setForm}
                  required
                />
                <Field
                  label="Basic salary (₹)"
                  name="basic"
                  type="number"
                  form={form}
                  setForm={setForm}
                  required
                />
                <Field
                  label="Allowances (₹)"
                  name="allowances"
                  type="number"
                  form={form}
                  setForm={setForm}
                />
                <Field
                  label="Deductions (₹)"
                  name="deductions"
                  type="number"
                  form={form}
                  setForm={setForm}
                />
                <SelectField
                  label="Payment status"
                  name="status"
                  form={form}
                  setForm={setForm}
                  options={["Pending", "Paid"].map((x) => [x, x])}
                />
              </>
            )}
          </Modal>
        )}
      </main>
    </div>
  );
}

function Login({ onLogin, error }) {
  const [email, setEmail] = useState("admin@hr.local"),
    [password, setPassword] = useState("Admin@12345"),
    [busy, setBusy] = useState(false);
  return (
    <div className="login-page">
      <div className="login-art">
        <div className="art-orb orb-one" />
        <div className="art-orb orb-two" />
        <div className="art-copy">
          <div className="brand light-brand">
            <div className="brand-icon">
              <BriefcaseBusiness size={22} />
            </div>
            <div>
              <b>PeopleDesk</b>
              <small>HR MANAGEMENT</small>
            </div>
          </div>
          <div className="art-message">
            <span>PEOPLE FIRST. ALWAYS.</span>
            <h1>Build a workplace where everyone can thrive.</h1>
            <p>
              One simple space to manage your people, processes and progress.
            </p>
          </div>
          <div className="art-footer">
            © 2026 PeopleDesk · People operations, simplified
          </div>
        </div>
      </div>
      <div className="login-side">
        <form
          className="login-card"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            await onLogin(email, password);
            setBusy(false);
          }}
        >
          <div className="login-symbol">
            <BriefcaseBusiness size={24} />
          </div>
          <p className="eyebrow">WELCOME BACK</p>
          <h2>Sign in to your workspace</h2>
          <p className="login-desc">
            Enter your details to access your HR dashboard.
          </p>
          {error && <div className="alert error-alert">{error}</div>}
          <label>Email address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button className="primary-btn login-submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"} <span>→</span>
          </button>
          <div className="demo-credentials">
            <b>Starter admin account</b>
            <span>admin@hr.local</span>
            <span>Admin@12345</span>
            <small>Change this password after your first login.</small>
          </div>
        </form>
      </div>
    </div>
  );
}
function Dashboard({ stats, employees, leaves, attendance, setPage }) {
  const cards = [
    ["Total employees", stats.employees || 0, Users, "blue"],
    ["Active employees", stats.activeEmployees || 0, TrendingUp, "green"],
    ["Present today", stats.attendanceToday || 0, CalendarCheck, "purple"],
    ["Pending leave", stats.pendingLeaves || 0, CalendarDays, "orange"],
  ];
  return (
    <>
      <div className="stats-grid">
        {cards.map(([label, value, Icon, color]) => (
          <div className="stat-card" key={label}>
            <div className={`stat-icon ${color}`}>
              <Icon size={20} />
            </div>
            <div className="stat-label">{label}</div>
            <div className="stat-value">{value}</div>
            <div className="stat-foot">
              <span className="positive-dot" /> Updated just now
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel wide-panel">
          <div className="panel-head">
            <div>
              <h3>Recent employees</h3>
              <p>Your latest team additions</p>
            </div>
            <button className="text-btn" onClick={() => setPage("employees")}>
              View all →
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>EMPLOYEE</th>
                  <th>DEPARTMENT</th>
                  <th>DESIGNATION</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {employees.slice(0, 5).map((e) => (
                  <tr key={e._id}>
                    <td>
                      <div className="person-cell">
                        <div className="avatar small-avatar">{e.name?.[0]}</div>
                        <div>
                          <b>{e.name}</b>
                          <small>{e.employeeId}</small>
                        </div>
                      </div>
                    </td>
                    <td>{e.department?.name || "—"}</td>
                    <td>{e.designation || "—"}</td>
                    <td>
                      <Status value={e.status} />
                    </td>
                  </tr>
                ))}
                {!employees.length && (
                  <Empty colSpan="4" text="No employees added yet" />
                )}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h3>Leave requests</h3>
              <p>Latest requests to review</p>
            </div>
            <button className="text-btn" onClick={() => setPage("leaves")}>
              View all →
            </button>
          </div>
          <div className="leave-mini-list">
            {leaves.slice(0, 5).map((l) => (
              <div className="leave-mini" key={l._id}>
                <div className="avatar small-avatar">
                  {l.employee?.name?.[0] || "E"}
                </div>
                <div className="leave-mini-info">
                  <b>{l.employee?.name || "Employee"}</b>
                  <small>
                    {l.leaveType} · {dateText(l.fromDate)}
                  </small>
                </div>
                <Status value={l.status} />
              </div>
            ))}
            {!leaves.length && <Empty text="No leave requests" />}
          </div>
        </section>
      </div>
      <div className="bottom-note">
        <div className="note-icon">
          <ShieldCheck size={20} />
        </div>
        <div>
          <b>Your people operations at a glance</b>
          <p>
            Keep employee records, attendance, leave and payroll information
            organized in one workspace.
          </p>
        </div>
      </div>
    </>
  );
}
function Employees({ rows, query, setQuery, canManage, isAdmin, onDelete }) {
  return (
    <section className="panel">
      <div className="toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search by name, ID, email or role..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="record-count">{rows.length} employees</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>EMPLOYEE</th>
              <th>DEPARTMENT</th>
              <th>DESIGNATION</th>
              <th>JOINING DATE</th>
              <th>STATUS</th>
              {isAdmin && <th>ACTION</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e._id}>
                <td>
                  <div className="person-cell">
                    <div className="avatar small-avatar">{e.name?.[0]}</div>
                    <div>
                      <b>{e.name}</b>
                      <small>
                        {e.employeeId} · {e.email}
                      </small>
                    </div>
                  </div>
                </td>
                <td>{e.department?.name || "—"}</td>
                <td>{e.designation || "—"}</td>
                <td>{dateText(e.joiningDate)}</td>
                <td>
                  <Status value={e.status} />
                </td>
                {isAdmin && (
                  <td>
                    <button
                      className="danger-text"
                      onClick={() => onDelete(e._id)}
                    >
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {!rows.length && (
              <Empty
                colSpan={isAdmin ? 6 : 5}
                text="No matching employees. Add your first employee to get started."
              />
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function Attendance({ rows, employees }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>Attendance register</h3>
          <p>Daily employee check-in and check-out records</p>
        </div>
        <span className="record-count">{rows.length} records</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>EMPLOYEE</th>
              <th>DATE</th>
              <th>CHECK IN</th>
              <th>CHECK OUT</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                <td>
                  <div className="person-cell">
                    <div className="avatar small-avatar">
                      {r.employee?.name?.[0] || "E"}
                    </div>
                    <b>{r.employee?.name || "Employee"}</b>
                  </div>
                </td>
                <td>{dateText(r.date)}</td>
                <td>{r.checkIn || "—"}</td>
                <td>{r.checkOut || "—"}</td>
                <td>
                  <Status value={r.status} />
                </td>
              </tr>
            ))}
            {!rows.length && (
              <Empty colSpan="5" text="No attendance records yet" />
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function Leaves({ rows, canManage, onStatus }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>Leave applications</h3>
          <p>Review and track employee time-off requests</p>
        </div>
        <span className="record-count">{rows.length} requests</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>EMPLOYEE</th>
              <th>TYPE</th>
              <th>DATES</th>
              <th>REASON</th>
              <th>STATUS</th>
              {canManage && <th>REVIEW</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l._id}>
                <td>
                  <b>{l.employee?.name || "Employee"}</b>
                </td>
                <td>{l.leaveType}</td>
                <td>
                  {dateText(l.fromDate)} – {dateText(l.toDate)}
                </td>
                <td className="reason-cell">{l.reason}</td>
                <td>
                  <Status value={l.status} />
                </td>
                {canManage && (
                  <td>
                    {l.status === "Pending" ? (
                      <div className="review-actions">
                        <button
                          className="approve-btn"
                          onClick={() => onStatus("leaves", l._id, "Approved")}
                          title="Approve"
                        >
                          <Check size={16} />
                        </button>
                        <button
                          className="reject-btn"
                          onClick={() => onStatus("leaves", l._id, "Rejected")}
                          title="Reject"
                        >
                          <XCircle size={16} />
                        </button>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>
                )}
              </tr>
            ))}
            {!rows.length && (
              <Empty
                colSpan={canManage ? 6 : 5}
                text="No leave requests found"
              />
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function Payroll({ rows }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <div>
          <h3>Payroll records</h3>
          <p>Monthly salary overview</p>
        </div>
        <span className="record-count">{rows.length} records</span>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>EMPLOYEE</th>
              <th>MONTH</th>
              <th>BASIC</th>
              <th>ALLOWANCES</th>
              <th>DEDUCTIONS</th>
              <th>NET SALARY</th>
              <th>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._id}>
                <td>
                  <b>{r.employee?.name || "Employee"}</b>
                </td>
                <td>{r.month}</td>
                <td>{money(r.basic)}</td>
                <td>{money(r.allowances)}</td>
                <td>{money(r.deductions)}</td>
                <td>
                  <b>{money(r.netSalary)}</b>
                </td>
                <td>
                  <Status value={r.status} />
                </td>
              </tr>
            ))}
            {!rows.length && (
              <Empty colSpan="7" text="No payroll records yet" />
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
function Departments({ rows }) {
  return (
    <div className="department-grid">
      {rows.map((d) => (
        <div className="department-card" key={d._id}>
          <div className="dept-icon">
            <Building2 size={21} />
          </div>
          <h3>{d.name}</h3>
          <p>{d.description || "No description added."}</p>
          <span>{d.name}</span>
        </div>
      ))}
      {!rows.length && (
        <div className="panel">
          <Empty text="No departments yet. Add a department to organize your team." />
        </div>
      )}
    </div>
  );
}
function Status({ value }) {
  const cls = String(value || "")
    .toLowerCase()
    .replaceAll(" ", "-");
  return <span className={`status-pill ${cls}`}>{value || "—"}</span>;
}
function Empty({ text, colSpan }) {
  return (
    <tr>
      <td colSpan={colSpan || 1}>
        <div className="empty-state">
          <div className="empty-icon">
            <BriefcaseBusiness size={22} />
          </div>
          <b>{text}</b>
        </div>
      </td>
    </tr>
  );
}
function Field({
  label,
  name,
  form,
  setForm,
  type = "text",
  required,
  placeholder,
}) {
  return (
    <label className="form-field">
      {label}
      <input
        type={type}
        required={required}
        placeholder={placeholder || label}
        value={form[name] ?? ""}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      />
    </label>
  );
}
function SelectField({ label, name, form, setForm, options }) {
  return (
    <label className="form-field">
      {label}
      <select
        value={form[name] ?? ""}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map(([v, t]) => (
          <option key={v} value={v}>
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
function Modal({ title, onClose, onSubmit, children }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="modal-card" onSubmit={onSubmit}>
        <div className="modal-head">
          <div>
            <p className="eyebrow">PEOPLEDESK / NEW RECORD</p>
            <h2>{title}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        <div className="modal-fields">{children}</div>
        <div className="modal-actions">
          <button type="button" className="secondary-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="primary-btn">Save record</button>
        </div>
      </form>
    </div>
  );
}
export default App;
