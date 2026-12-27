import { motion } from "framer-motion";
import { BellRing, CalendarClock, Sparkles } from "lucide-react";
import { APPLICATION_STATUSES } from "../services/api";

const CUSHION_EASE = [0.4, 0, 0.2, 1];

function getFollowUpLabel(dateValue) {
  const target = new Date(dateValue);
  const now = new Date();
  const diffDays = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
  if (diffDays === 0) return "Due today";
  if (diffDays === 1) return "Tomorrow";
  return `In ${diffDays}d`;
}

export default function InsightsRow({
  applications,
  stats,
  activeStatus,
  onSelectStatus,
  onEditApplication,
}) {
  const upcoming = applications
    .filter(
      (app) =>
        app.followUpDate &&
        app.status !== "Rejected" &&
        app.status !== "Offer"
    )
    .sort((a, b) => new Date(a.followUpDate) - new Date(b.followUpDate))
    .slice(0, 4);

  const byStatus = stats?.byStatus || {};

  return (
    <motion.section
      className="insights-grid"
      aria-label="Follow-up reminders and stage shortcuts"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.14, ease: CUSHION_EASE }}
    >
      <div className="insight-card">
        <div className="insight-card__header">
          <span className="insight-card__title">
            <BellRing size={16} />
            Upcoming Follow-ups
          </span>
          <span className="insight-card__badge">{upcoming.length} active</span>
        </div>

        {upcoming.length === 0 ? (
          <div className="insight-empty">
            <CalendarClock size={18} />
            <span>No pending follow-ups. Add a reminder date on any card.</span>
          </div>
        ) : (
          <ul className="followup-list">
            {upcoming.map((app) => {
              const label = getFollowUpLabel(app.followUpDate);
              const isOverdue = label.includes("overdue");
              return (
                <li key={app._id}>
                  <button
                    type="button"
                    className="followup-row"
                    onClick={() => onEditApplication(app)}
                  >
                    <div>
                      <strong>{app.company}</strong>
                      <span>{app.role}</span>
                    </div>
                    <span
                      className={`followup-chip ${isOverdue ? "followup-chip--overdue" : ""}`}
                    >
                      {label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="insight-card">
        <div className="insight-card__header">
          <span className="insight-card__title">
            <Sparkles size={16} />
            Stage Quick-Filters
          </span>
          <span className="insight-card__badge">
            {stats?.total || 0} total
          </span>
        </div>

        <p className="insight-card__hint">
          Tap a stage pebble below to filter your applications immediately.
        </p>

        <div className="stage-pills">
          <button
            type="button"
            className={`stage-pill ${activeStatus === "All" ? "stage-pill--active" : ""}`}
            onClick={() => onSelectStatus("All")}
          >
            All <strong>{stats?.total || 0}</strong>
          </button>
          {APPLICATION_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              className={`stage-pill ${activeStatus === status ? "stage-pill--active" : ""}`}
              onClick={() => onSelectStatus(status)}
            >
              <i className={`legend-dot legend-dot--${status.toLowerCase()}`} />
              {status} <strong>{byStatus[status] || 0}</strong>
            </button>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
