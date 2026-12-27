import { motion } from "framer-motion";
import {
  BellRing,
  Calendar,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
} from "lucide-react";
import { APPLICATION_STATUSES } from "../services/api";

const CUSHION_EASE = [0.4, 0, 0.2, 1];

function formatShortDate(dateValue) {
  if (!dateValue) return "—";
  return new Date(dateValue).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ApplicationCard({
  application,
  onEdit,
  onDelete,
  onStatusChange,
  compact = false,
  index = 0,
}) {
  const priority = application.priority || "Medium";
  const isClosed =
    application.status === "Rejected" || application.status === "Offer";

  const hasFollowUp = Boolean(application.followUpDate) && !isClosed;
  const isOverdue =
    hasFollowUp && new Date(application.followUpDate) < new Date();

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.04, 0.24),
        ease: CUSHION_EASE,
      }}
      whileHover={{ y: -2 }}
      className={`app-card ${compact ? "app-card--compact" : ""}`}
    >
      <div className="app-card__header">
        <div>
          <div className="app-card__title-row">
            <h3 className="app-card__company">{application.company}</h3>
            <span
              className={`priority-badge priority-badge--${priority.toLowerCase()}`}
            >
              {priority}
            </span>
          </div>
          <p className="app-card__role">{application.role}</p>
        </div>

        <select
          className={`status-pill status-pill--${application.status.toLowerCase()}`}
          value={application.status}
          onChange={(e) => onStatusChange(application._id, e.target.value)}
          aria-label={`Change status for ${application.company}`}
        >
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="app-card__meta">
        <span className="meta-chip">{application.workMode}</span>
        {application.location && (
          <span className="meta-item">
            <MapPin size={14} />
            {application.location}
          </span>
        )}
        {application.salary && (
          <span className="meta-item">{application.salary}</span>
        )}
        <span className="meta-item">
          <Calendar size={14} />
          {formatShortDate(application.appliedDate)}
        </span>
      </div>

      {hasFollowUp && (
        <div
          className={`followup-banner ${isOverdue ? "followup-banner--overdue" : ""}`}
        >
          <BellRing size={13} />
          <span>
            {isOverdue ? "Follow-up overdue: " : "Follow-up: "}
            {formatShortDate(application.followUpDate)}
          </span>
        </div>
      )}

      {Array.isArray(application.tags) && application.tags.length > 0 && (
        <div className="tag-list">
          {application.tags.map((tag) => (
            <span key={tag} className="tag-chip">
              {tag}
            </span>
          ))}
        </div>
      )}

      {!compact && application.notes && (
        <p className="app-card__notes">{application.notes}</p>
      )}

      <div className="app-card__actions">
        {application.jobUrl ? (
          <a
            href={application.jobUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-link"
          >
            Job Posting <ExternalLink size={14} />
          </a>
        ) : (
          <span />
        )}

        <div className="app-card__buttons">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(application)}
            title="Edit application"
            aria-label={`Edit ${application.company}`}
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            className="icon-btn icon-btn--danger"
            onClick={() => onDelete(application._id, application.company)}
            title="Delete application"
            aria-label={`Delete ${application.company}`}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
