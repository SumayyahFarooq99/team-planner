"use client";

import { useEffect, useState } from "react";
import type { Task, TaskStatus } from "@/types";

type Props = {
  task?: Task | null;
  onClose: () => void;
  onSave: (values: { title: string; dueDate: string; status: TaskStatus }) => void;
};

export default function TaskModal({ task, onClose, onSave }: Props) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? "");
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? "todo");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !dueDate) return;
    onSave({ title: title.trim(), dueDate, status });
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-heading">
          <div>
            <p className="eyebrow">TASK DETAILS</p>
            <h2>{task ? "Edit task" : "Create a task"}</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close">×</button>
        </div>
        <label className="field-label">Task title</label>
        <input autoFocus maxLength={100} placeholder="e.g. Prepare project proposal" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <label className="field-label">Due date</label>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
        <label className="field-label">Status</label>
        <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
          <option value="todo">To do</option>
          <option value="doing">Doing</option>
          <option value="done">Done</option>
        </select>
        <div className="modal-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={!title.trim() || !dueDate}>{task ? "Save changes" : "Create task"}</button>
        </div>
      </form>
    </div>
  );
}
