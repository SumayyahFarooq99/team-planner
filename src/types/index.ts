export type Space = "personal" | "team";
export type TaskStatus = "todo" | "doing" | "done";
export type TeamRole = "owner" | "member" | "guest";

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  status: TaskStatus;
  space: Space;
  createdAt: number;
}

export type TasksBySpace = Record<Space, Task[]>;
