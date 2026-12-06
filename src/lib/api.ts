import type { Space, Task } from "@/types";
import { readTasks, writeTasks } from "./storage";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function simulateRequest(): Promise<void> {
  await wait(1000);
  if (Math.random() < 0.2) {
    throw new Error("The server had a little hiccup. Please try again.");
  }
}

export async function fetchTasks(space: Space): Promise<Task[]> {
  await simulateRequest();
  return readTasks()[space];
}

export async function persistTasks(space: Space, tasks: Task[]): Promise<void> {
  await simulateRequest();
  const all = readTasks();
  writeTasks({ ...all, [space]: tasks });
}
