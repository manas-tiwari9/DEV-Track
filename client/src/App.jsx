import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, LogOut, Plus, RefreshCw, Sparkles, User } from "lucide-react";
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  fetchCurrentUser,
  fetchStats,
  seedApplications,
  updateApplication,
  updateApplicationStatus,
} from "./services/api";
import AuthPage from "./components/AuthPage";
import StatsBar from "./components/StatsBar";
import InsightsRow from "./components/InsightsRow";
import FilterBar from "./components/FilterBar";
import ApplicationCard from "./components/ApplicationCard";
import KanbanBoard from "./components/KanbanBoard";
import ApplicationFormModal from "./components/ApplicationFormModal";
import "./App.css";

function exportToCsv(applications) {
  const headers = [
    "Company",
    "Role",
    "Status",
    "Priority",
    "Work Mode",
    "Location",
    "Salary",
    "Applied Date",
    "Follow-up Date",
    "Tags",
    "Job URL",
    "Notes",
  ];

  const escapeCell = (val) => {
    const str = String(val ?? "");
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = applications.map((app) => [
    app.company,
    app.role,
    app.status,
    app.priority || "Medium",
    app.workMode,
    app.location || "",
    app.salary || "",
    app.appliedDate ? new Date(app.appliedDate).toISOString().split("T")[0] : "",
    app.followUpDate
      ? new Date(app.followUpDate).toISOString().split("T")[0]
      : "",
    Array.isArray(app.tags) ? app.tags.join("; ") : "",
    app.jobUrl || "",
    app.notes || "",
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCell).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `devtrack-applications-${new Date().toISOString().split("T")[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("devtrack_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [authChecked, setAuthChecked] = useState(false);

  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [workModeFilter, setWorkModeFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sort, setSort] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("devtrack_token");
    localStorage.removeItem("devtrack_user");
    setUser(null);
    setApplications([]);
    setStats(null);
    setError("");
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("devtrack_token");
    if (!token) {
      setAuthChecked(true);
      setLoading(false);
      return;
    }

    fetchCurrentUser()
      .then((res) => {
        setUser(res.user);
        localStorage.setItem("devtrack_user", JSON.stringify(res.user));
      })
      .catch(() => {
        handleLogout();
      })
      .finally(() => {
        setAuthChecked(true);
      });
  }, [handleLogout]);

  function handleAuthSuccess(token, nextUser) {
    localStorage.setItem("devtrack_token", token);
    localStorage.setItem("devtrack_user", JSON.stringify(nextUser));
    setUser(nextUser);
    setError("");
  }

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      setError("");
      const [appsRes, statsRes] = await Promise.all([
        fetchApplications({
          search: search.trim() || undefined,
          status: statusFilter,
          workMode: workModeFilter,
          priority: priorityFilter,
          sort,
        }),
        fetchStats(),
      ]);
      setApplications(appsRes.data || []);
      setStats(statsRes.data || null);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }
      setError(
        err.response?.data?.message ||
          "Could not connect to the backend API. Make sure the server and MongoDB are running."
      );
    } finally {
      setLoading(false);
    }
  }, [user, search, statusFilter, workModeFilter, priorityFilter, sort, handleLogout]);

  useEffect(() => {
    if (!user || !authChecked) return;
    const timer = setTimeout(() => {
      loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [user, authChecked, loadData]);

  function openCreateModal() {
    setEditingApp(null);
    setModalOpen(true);
  }

  function openEditModal(app) {
    setEditingApp(app);
    setModalOpen(true);
  }

  async function handleSave(payload) {
    try {
      setSubmitting(true);
      setError("");
      if (editingApp) {
        await updateApplication(editingApp._id, payload);
      } else {
        await createApplication(payload);
      }
      setModalOpen(false);
      setEditingApp(null);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save application.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id, nextStatus) {
    try {
      setError("");
      await updateApplicationStatus(id, nextStatus);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status.");
    }
  }

  async function handleDelete(id, company) {
    if (!window.confirm(`Delete application for ${company}?`)) return;
    try {
      setError("");
      await deleteApplication(id);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete application.");
    }
  }

  async function handleSeedSamples() {
    try {
      setLoading(true);
      setError("");
      await seedApplications();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load sample data.");
      setLoading(false);
    }
  }

  if (!authChecked) {
    return <div className="empty-state">Checking session...</div>;
  }

  if (!user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="topbar__brand">
          <h1 className="topbar__title">DevTrack</h1>
          <p className="topbar__subtitle">
            Job &amp; Internship Application Tracker
          </p>
        </div>

        <div className="topbar__actions">
          <div className="user-pill" title={user.email}>
            <User size={15} />
            <span>{user.name}</span>
            {user.targetRole && (
              <span className="user-pill__role">· {user.targetRole}</span>
            )}
          </div>

          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => exportToCsv(applications)}
            disabled={applications.length === 0}
            title="Export filtered applications to CSV"
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            type="button"
            className="btn btn--secondary"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "spin-slow" : ""} />
            Refresh
          </button>

          <button
            type="button"
            className="btn btn--primary"
            onClick={openCreateModal}
          >
            <Plus size={16} />
            Add Application
          </button>

          <button
            type="button"
            className="btn btn--secondary"
            onClick={handleLogout}
            title="Sign out"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <main className="container">
        <section className="welcome-plaque" aria-label="Workspace overview">
          <div>
            <h2 className="welcome-plaque__title">
              Welcome back, {user.name.split(" ")[0]}
            </h2>
            <p className="welcome-plaque__text">
              Keep every job and internship application organized in one calm
              workspace — track stages, follow-ups, and offers at a glance.
            </p>
          </div>
          <button
            type="button"
            className="btn btn--accent"
            onClick={openCreateModal}
          >
            <Plus size={16} />
            New Application
          </button>
        </section>

        <StatsBar stats={stats} />

        <InsightsRow
          applications={applications}
          stats={stats}
          activeStatus={statusFilter}
          onSelectStatus={setStatusFilter}
          onEditApplication={openEditModal}
        />

        <FilterBar
          search={search}
          onSearchChange={setSearch}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          workMode={workModeFilter}
          onWorkModeChange={setWorkModeFilter}
          priority={priorityFilter}
          onPriorityChange={setPriorityFilter}
          sort={sort}
          onSortChange={setSort}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
        />

        {error && <div className="alert alert--error">{error}</div>}

        {loading ? (
          <div className="empty-state">Loading applications...</div>
        ) : applications.length === 0 ? (
          <div className="empty-state">
            <p>No applications match your current view.</p>
            <div className="empty-state__actions">
              <button
                type="button"
                className="btn btn--primary"
                onClick={openCreateModal}
              >
                <Plus size={16} />
                Track your first application
              </button>
              {stats?.total === 0 && (
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={handleSeedSamples}
                >
                  <Sparkles size={16} />
                  Load 5 Sample Applications
                </button>
              )}
            </div>
          </div>
        ) : viewMode === "board" ? (
          <motion.div
            key="board-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          >
            <KanbanBoard
              applications={applications}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
            />
          </motion.div>
        ) : (
          <motion.section
            key="grid-view"
            className="cards-grid"
            aria-label="Tracked applications"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            <AnimatePresence>
              {applications.map((app, index) => (
                <ApplicationCard
                  key={app._id}
                  application={app}
                  index={index}
                  onEdit={openEditModal}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </AnimatePresence>
          </motion.section>
        )}
      </main>

      <ApplicationFormModal
        isOpen={modalOpen}
        initialData={editingApp}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSave}
        submitting={submitting}
      />
    </div>
  );
}
