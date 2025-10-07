import { z } from "zod";

export const taskSchema = z.object({
  detail: z.string(),
  status: z.enum(["pending", "in_progress", "completed"]),
});

export const updateTaskSchema = z
  .object({
    position: z.number(),
  })
  .extend(taskSchema.shape);

export const TASKS_MEMORY: z.infer<typeof taskSchema>[] = [
  {
    detail: "Task 1",
    status: "pending",
  },
];

class InMemoryTasks {
  private tasks: z.infer<typeof taskSchema>[] = TASKS_MEMORY;

  addTask(task: z.infer<typeof taskSchema>) {
    this.tasks.push(task);
  }

  updateTask(update: z.infer<typeof updateTaskSchema>) {
    const { position, detail, status } = update;
    this.tasks[position] = { detail, status };
  }

  deleteTask(position: number) {
    this.tasks = this.tasks.filter((_, index) => index !== position);
  }

  getTasks() {
    return this.tasks;
  }
}

export const inmemoryTasks = new InMemoryTasks();
