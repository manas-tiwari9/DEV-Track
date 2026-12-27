import { Kanban, LayoutGrid, Search } from "lucide-react";
import { APPLICATION_STATUSES, PRIORITIES, WORK_MODES } from "../services/api";

export default function FilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  workMode,
  onWorkModeChange,
  priority,
  onPriorityChange,
  sort,
  onSortChange,
  viewMode,
  onViewModeChange,
}) {
  return (
    <section className="filter-bar" aria-label="Filter applications">
      <div className="filter-bar__search">
        <Search size={16} className="filter-bar__search-icon" />
        <input
          type="text"
          placeholder="Search company, role, location, or tag..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search applications"
        />
      </div>

      <div className="filter-bar__controls">
        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={workMode}
          onChange={(e) => onWorkModeChange(e.target.value)}
          aria-label="Filter by work mode"
        >
          <option value="All">All Modes</option>
          {WORK_MODES.map((mode) => (
            <option key={mode} value={mode}>
              {mode}
            </option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(e) => onPriorityChange(e.target.value)}
          aria-label="Filter by priority"
        >
          <option value="All">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p} Priority
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort applications"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="company">Company (A–Z)</option>
          <option value="followUp">Follow-up Date</option>
        </select>

        <div className="view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            className={`view-toggle__btn ${viewMode === "grid" ? "view-toggle__btn--active" : ""}`}
            onClick={() => onViewModeChange("grid")}
            title="Grid view"
          >
            <LayoutGrid size={15} />
            Grid
          </button>
          <button
            type="button"
            className={`view-toggle__btn ${viewMode === "board" ? "view-toggle__btn--active" : ""}`}
            onClick={() => onViewModeChange("board")}
            title="Kanban board view"
          >
            <Kanban size={15} />
            Board
          </button>
        </div>
      </div>
    </section>
  );
}
