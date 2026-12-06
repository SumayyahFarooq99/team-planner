import type { Space, Task, TasksBySpace } from "@/types";

const STORAGE_KEY = "team-planner-tasks-v1";

export const emptyTasks: TasksBySpace = { personal: [], team: [] };

export function readTasks(): TasksBySpace {
  if (typeof window === "undefined") return emptyTasks;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyTasks;
    const parsed = JSON.parse(raw) as Partial<TasksBySpace>;
    return {
      personal: Array.isArray(parsed.personal) ? parsed.personal : [],
      team: Array.isArray(parsed.team) ? parsed.team : [],
    };
  } catch {
    return emptyTasks;
  }
}

export function writeTasks(tasks: TasksBySpace): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }
}

export function saveTaskList(space: Space, list: Task[]): TasksBySpace {
  const current = readTasks();
  const next = { ...current, [space]: list };
  writeTasks(next);
  return next;
}
