"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import TaskCard from "@/components/TaskCard";
import TaskModal from "@/components/TaskModal";
import { fetchTasks, persistTasks } from "@/lib/api";
import { readTasks } from "@/lib/storage";
import type { Space, Task, TaskStatus, TeamRole, TasksBySpace } from "@/types";

type Filter = "all" | TaskStatus;

export default function Home() {
  const [space, setSpace] = useState<Space>("personal");
  const [role, setRole] = useState<TeamRole>("owner");
  const [tasks, setTasks] = useState<TasksBySpace>({ personal: [], team: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const currentTasks = tasks[space];
  const isReadOnly = space === "team" && role === "guest";

  const loadSpace = useCallback(async (target: Space) => {
    setLoading(true);
    setError("");
    try {
      const stored = readTasks();
      setTasks(stored);
      const result = await fetchTasks(target);
      setTasks((prev) => ({ ...prev, [target]: result }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadSpace(space); }, [space, loadSpace]);

  const counts = useMemo(() => ({
    todo: currentTasks.filter((t) => t.status === "todo").length,
    doing: currentTasks.filter((t) => t.status === "doing").length,
    done: currentTasks.filter((t) => t.status === "done").length,
  }), [currentTasks]);

  const visibleTasks = useMemo(() => {
    return currentTasks.filter((task) => filter === "all" || task.status === filter)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [currentTasks, filter]);

  async function commit(nextList: Task[]) {
    const previous = tasks;
    setTasks((old) => ({ ...old, [space]: nextList }));
    setSaving(true);
    setError("");
    try {
      await persistTasks(space, nextList);
    } catch (err) {
      setTasks(previous);
      setError(err instanceof Error ? err.message : "Could not save changes. Please retry.");
    } finally {
      setSaving(false);
    }
  }

  function openCreate() {
    if (isReadOnly) return;
    if (currentTasks.length >= 5) { setUpgradeOpen(true); return; }
    setEditing(null);
    setModalOpen(true);
  }

  function save(values: { title: string; dueDate: string; status: TaskStatus }) {
    if (editing) {
      const next = currentTasks.map((task) => task.id === editing.id ? { ...task, ...values } : task);
      setModalOpen(false);
      void commit(next);
    } else {
      if (currentTasks.length >= 5) { setModalOpen(false); setUpgradeOpen(true); return; }
      const task: Task = { id: crypto.randomUUID(), ...values, space, createdAt: Date.now() };
      setModalOpen(false);
      void commit([...currentTasks, task]);
    }
  }

  function updateStatus(task: Task) {
    if (isReadOnly) return;
    const status: TaskStatus = task.status === "done" ? "todo" : "done";
    void commit(currentTasks.map((item) => item.id === task.id ? { ...item, status } : item));
  }

  function deleteTask(task: Task) {
    if (space === "team" && role !== "owner") return;
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    void commit(currentTasks.filter((item) => item.id !== task.id));
  }

  const heading = space === "personal" ? "My tasks" : "Team tasks";

  return (
    <main className="app-shell">
      <Sidebar space={space} onChange={(next) => { setFilter("all"); setSpace(next); }} personalCount={tasks.personal.length} teamCount={tasks.team.length} />
      <section className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{space === "personal" ? "Personal" : "Team space"}</strong></div>
          <div className="topbar-right">
            <span className="sync-label">{saving ? "Saving…" : "● All changes saved"}</span>
            <div className="role-control">
              <label htmlFor="role-select">Team role</label>
              <select id="role-select" value={role} onChange={(e) => setRole(e.target.value as TeamRole)}>
                <option value="owner">Owner</option><option value="member">Member</option><option value="guest">Guest</option>
              </select>
            </div>
            <div className="top-avatar">Y</div>
          </div>
        </header>

        <div className="content">
          <div className="page-intro">
            <div>
              <p className="eyebrow">{space === "personal" ? "YOUR SPACE" : "COLLABORATION"}</p>
              <h1>{heading}<span className="title-period">.</span></h1>
              <p className="intro-copy">{space === "personal" ? "A little progress each day adds up to big results." : "Keep everyone aligned and moving forward."}</p>
            </div>
            {!isReadOnly && <button className="button button-primary add-button" onClick={openCreate}><span>＋</span> Add task</button>}
          </div>

          {space === "team" && <div className="permission-note"><span>♧</span>{role === "owner" ? "You have full access as the workspace owner." : role === "member" ? "You can create, edit and complete tasks. Only the owner can delete." : "You are viewing this space as a guest. Editing is disabled."}</div>}

          <div className="stats-grid">
            <div className="stat-card"><span className="stat-label">TOTAL TASKS</span><strong>{currentTasks.length}<small> / 5</small></strong><span className="stat-foot">In this workspace</span></div>
            <div className="stat-card"><span className="stat-label">TO DO</span><strong>{counts.todo}</strong><span className="stat-foot"><i className="dot dot-todo" />Waiting to start</span></div>
            <div className="stat-card"><span className="stat-label">IN PROGRESS</span><strong>{counts.doing}</strong><span className="stat-foot"><i className="dot dot-doing" />Being worked on</span></div>
            <div className="stat-card"><span className="stat-label">COMPLETED</span><strong>{counts.done}</strong><span className="stat-foot"><i className="dot dot-done" />Nicely done</span></div>
          </div>

          <section className="tasks-section">
            <div className="section-heading">
              <div><h2>All tasks <span className="task-total">{currentTasks.length}</span></h2><p>Your tasks, organized in one place.</p></div>
              <div className="filter-wrap">
                <label htmlFor="filter-select">Show</label>
                <select id="filter-select" value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
                  <option value="all">All tasks</option><option value="todo">To do</option><option value="doing">Doing</option><option value="done">Done</option>
                </select>
              </div>
            </div>

            {loading ? <div className="state-card"><div className="spinner" /><strong>Loading your tasks</strong><p>Getting your workspace ready…</p></div>
            : error ? <div className="state-card error-state"><div className="state-symbol">!</div><strong>Couldn't load your tasks</strong><p>{error}</p><button className="button button-primary" onClick={() => void loadSpace(space)}>Try again</button></div>
            : visibleTasks.length === 0 ? <div className="state-card empty-state"><div className="empty-illustration">✳</div><strong>{filter === "all" ? "Nothing on your plate. Yet." : `No ${filter === "todo" ? "to do" : filter} tasks`}</strong><p>{filter === "all" ? "Add your first task and make today count." : "Try another filter to see your tasks."}</p>{filter === "all" && !isReadOnly && <button className="button button-primary" onClick={openCreate}>＋ Create your first task</button>}</div>
            : <div className="task-list">{visibleTasks.map((task) => <TaskCard key={task.id} task={task} role={space === "team" ? role : "owner"} onEdit={(t) => { setEditing(t); setModalOpen(true); }} onDelete={deleteTask} onComplete={updateStatus} />)}</div>}
          </section>
          <footer className="footer-note">Made for focused work <span>✳</span> {saving && "Saving changes…"}</footer>
        </div>
      </section>

      {modalOpen && <TaskModal task={editing} onClose={() => setModalOpen(false)} onSave={save} />}
      {upgradeOpen && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setUpgradeOpen(false); }}><div className="modal upgrade-modal"><button className="icon-button close-upgrade" onClick={() => setUpgradeOpen(false)}>×</button><div className="upgrade-icon">✦</div><p className="eyebrow">YOU'RE MAKING GREAT PROGRESS</p><h2>Ready for more room?</h2><p>You've reached the free plan limit of 5 tasks in this space. Upgrade your plan to add more tasks and keep your momentum going.</p><button className="button button-primary full-button" onClick={() => setUpgradeOpen(false)}>Got it</button></div></div>}
    </main>
  );
}
