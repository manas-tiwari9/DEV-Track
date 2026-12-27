import { APPLICATION_STATUSES } from "../services/api";
import ApplicationCard from "./ApplicationCard";

export default function KanbanBoard({
  applications,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  return (
    <section className="kanban-board" aria-label="Kanban pipeline board">
      {APPLICATION_STATUSES.map((status) => {
        const columnItems = applications.filter((app) => app.status === status);
        return (
          <div key={status} className="kanban-column">
            <header className="kanban-column__header">
              <span className="kanban-column__title">
                <i className={`legend-dot legend-dot--${status.toLowerCase()}`} />
                {status}
              </span>
              <span className="kanban-column__count">{columnItems.length}</span>
            </header>

            <div className="kanban-column__body">
              {columnItems.length === 0 ? (
                <div className="kanban-empty">No applications</div>
              ) : (
                columnItems.map((app) => (
                  <ApplicationCard
                    key={app._id}
                    application={app}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                    compact
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
