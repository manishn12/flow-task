import Task, { ITask } from "../models/task.model.js";

export const findTaskByTaskId = async (taskId: string): Promise<ITask | null> => {
  return await Task.findOne({ taskId, isArchived: false });
};

export const findTasksByProjectId = async (projectId: string, filters: Record<string, unknown> = {}): Promise<ITask[]> => {
  return await Task.find({ projectId, isArchived: false, ...filters }).sort({ createdAt: -1 });
};

export const findTasksByAssignedTo = async (userId: string): Promise<ITask[]> => {
  return await Task.find({ assignedTo: userId, isArchived: false }).sort({ createdAt: -1 });
};

export const createTaskDB = async (data: Partial<ITask>): Promise<ITask> => {
  return await new Task(data).save();
};

export const updateTaskDB = async (id: string, data: Partial<ITask>): Promise<ITask | null> => {
  return await Task.findByIdAndUpdate(id, data, { new: true });
};

export const softDeleteTaskDB = async (id: string): Promise<void> => {
  await Task.findByIdAndUpdate(id, { isArchived: true });
};
