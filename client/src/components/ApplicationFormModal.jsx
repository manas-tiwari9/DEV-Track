import { useEffect, useState } from "react";
import { X } from "lucide-react";
import {
  APPLICATION_STATUSES,
  PRIORITIES,
  WORK_MODES,
} from "../services/api";

const EMPTY_FORM = {
  company: "",
  role: "",
  status: "Applied",
  priority: "Medium",
  workMode: "Remote",
  location: "",
  salary: "",
  jobUrl: "",
  appliedDate: new Date().toISOString().split("T")[0],
  followUpDate: "",
  tagsInput: "",
  notes: "",
};

export default function ApplicationFormModal({
  isOpen,
  initialData,
  onClose,
  onSubmit,
  submitting,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (initialData) {
      setForm({
        company: initialData.company || "",
        role: initialData.role || "",
        status: initialData.status || "Applied",
        priority: initialData.priority || "Medium",
        workMode: initialData.workMode || "Remote",
        location: initialData.location || "",
        salary: initialData.salary || "",
        jobUrl: initialData.jobUrl || "",
        appliedDate: initialData.appliedDate
          ? new Date(initialData.appliedDate).toISOString().split("T")[0]
          : EMPTY_FORM.appliedDate,
        followUpDate: initialData.followUpDate
          ? new Date(initialData.followUpDate).toISOString().split("T")[0]
          : "",
        tagsInput: Array.isArray(initialData.tags)
          ? initialData.tags.join(", ")
          : "",
        notes: initialData.notes || "",
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setValidationError("");
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.company.trim()) {
      setValidationError("Company name is required.");
      return;
    }
    if (form.role.trim().length < 2) {
      setValidationError("Job role must be at least 2 characters.");
      return;
    }
    if (form.jobUrl.trim()) {
      try {
        const parsed = new URL(form.jobUrl.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          setValidationError("Job URL must start with http:// or https://");
          return;
        }
      } catch {
        setValidationError("Please enter a valid Job URL (including https://).");
        return;
      }
    }

    const tags = form.tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);

    setValidationError("");
    await onSubmit({
      company: form.company.trim(),
      role: form.role.trim(),
      status: form.status,
      priority: form.priority,
      workMode: form.workMode,
      location: form.location.trim(),
      salary: form.salary.trim(),
      jobUrl: form.jobUrl.trim(),
      appliedDate: form.appliedDate,
      followUpDate: form.followUpDate || null,
      tags,
      notes: form.notes.trim(),
    });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-card__header">
          <h2>{initialData ? "Edit Application" : "Add Application"}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {validationError && (
          <div className="alert alert--error">{validationError}</div>
        )}

        <form onSubmit={handleSubmit} className="app-form">
          <div className="form-grid">
            <label>
              Company *
              <input
                name="company"
                value={form.company}
                onChange={handleChange}
                placeholder="e.g. Stripe"
                maxLength={100}
                required
              />
            </label>

            <label>
              Role *
              <input
                name="role"
                value={form.role}
                onChange={handleChange}
                placeholder="e.g. Full Stack Intern"
                maxLength={120}
                required
              />
            </label>

            <label>
              Status
              <select name="status" value={form.status} onChange={handleChange}>
                {APPLICATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Priority
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Work Mode
              <select
                name="workMode"
                value={form.workMode}
                onChange={handleChange}
              >
                {WORK_MODES.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Location
              <input
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="e.g. Bengaluru, IN"
                maxLength={100}
              />
            </label>

            <label>
              Compensation
              <input
                name="salary"
                value={form.salary}
                onChange={handleChange}
                placeholder="e.g. 15 LPA or $120k"
                maxLength={60}
              />
            </label>

            <label>
              Applied Date
              <input
                type="date"
                name="appliedDate"
                value={form.appliedDate}
                onChange={handleChange}
              />
            </label>

            <label>
              Follow-up Reminder
              <input
                type="date"
                name="followUpDate"
                value={form.followUpDate}
                onChange={handleChange}
              />
            </label>

            <label>
              Job Posting URL
              <input
                name="jobUrl"
                value={form.jobUrl}
                onChange={handleChange}
                placeholder="https://company.com/careers/123"
              />
            </label>
          </div>

          <label>
            Skill Tags (comma-separated, max 8)
            <input
              name="tagsInput"
              value={form.tagsInput}
              onChange={handleChange}
              placeholder="e.g. React, Node.js, MongoDB"
            />
          </label>

          <label>
            Notes
            <textarea
              name="notes"
              rows={3}
              value={form.notes}
              onChange={handleChange}
              placeholder="Referral details, interview rounds, follow-up reminders..."
              maxLength={1000}
            />
          </label>

          <div className="modal-card__footer">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting}
            >
              {submitting
                ? "Saving..."
                : initialData
                  ? "Save Changes"
                  : "Add Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
