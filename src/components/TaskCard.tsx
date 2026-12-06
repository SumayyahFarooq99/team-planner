"use client";

import type { Task, TeamRole } from "@/types";

const statusLabel = { todo: "To do", doing: "Doing", done: "Done" };

type Props = {
  task: Task;
  role: TeamRole;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onComplete: (task: Task) => void;
};

export default function TaskCard({ task, role, onEdit, onDelete, onComplete }: Props) {
  const overdue = task.dueDate < new Date().toISOString().slice(0, 10) && task.status !== "done";
  return (
    <article className={`task-card ${task.status === "done" ? "task-done" : ""}`}>
      <button
        className={`check-button ${task.status === "done" ? "checked" : ""}`}
        onClick={() => onComplete(task)}
        disabled={role === "guest"}
        aria-label={task.status === "done" ? "Mark as not done" : "Mark as done"}
        title={role === "guest" ? "Guests have view-only access" : "Mark complete"}
      >{task.status === "done" ? "✓" : ""}</button>
      <div className="task-main">
        <h3>{task.title}</h3>
        <div className="task-meta">
          <span className={`status-pill status-${task.status}`}>{statusLabel[task.status]}</span>
          <span className={overdue ? "due-date overdue" : "due-date"}>◷ {overdue ? "Overdue · " : "Due · "}{new Date(`${task.dueDate}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
        </div>
      </div>
      {role !== "guest" && (
        <div className="task-actions">
          <button className="icon-button" onClick={() => onEdit(task)} aria-label="Edit task" title="Edit">✎</button>
          {role === "owner" && <button className="icon-button delete-action" onClick={() => onDelete(task)} aria-label="Delete task" title="Delete">⌫</button>}
        </div>
      )}
    </article>
  );
}
