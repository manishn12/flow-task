import { Request, Response } from "express";
import AppResponse from "../utils/AppResponse.js";
import {
  assignTask,
  createTask,
  deleteTask,
  getMyTasks,
  getTaskById,
  getTasksForProject,
  updateTask,
} from "../services/task.service.js";

export const createTaskController = async (req: Request, res: Response): Promise<void> => {
  const projectId = req.params.projectId as string;
  const userId = String(req.user!._id);

  const task = await createTask(projectId, userId, req.body);
  res.status(201).json(new AppResponse("Task created successfully", task));
};

export const getTasksController = async (req: Request, res: Response): Promise<void> => {
  const projectId = req.params.projectId as string;
  const userId = String(req.user!._id);

  const { status, priority, assignedTo } = req.query;
  const filters: Record<string, unknown> = {};
  if (status) filters.status = status as string;
  if (priority) filters["priority.level"] = Number(priority);
  if (assignedTo) filters.assignedTo = assignedTo as string;

  const tasks = await getTasksForProject(projectId, userId, filters);
  res.status(200).json(new AppResponse("Success", tasks));
};

export const getTaskController = async (req: Request, res: Response): Promise<void> => {
  const taskId = req.params.taskId as string;
  const userId = String(req.user!._id);

  const task = await getTaskById(taskId, userId);
  res.status(200).json(new AppResponse("Success", task));
};

export const updateTaskController = async (req: Request, res: Response): Promise<void> => {
  const taskId = req.params.taskId as string;
  const userId = String(req.user!._id);
  const userRole = req.user!.role;

  const task = await updateTask(taskId, userId, userRole, req.body);
  res.status(200).json(new AppResponse("Task updated successfully", task));
};

export const assignTaskController = async (req: Request, res: Response): Promise<void> => {
  const taskId = req.params.taskId as string;
  const requesterId = String(req.user!._id);
  const requesterRole = req.user!.role;
  const { assigneeId } = req.body;

  const task = await assignTask(taskId, requesterId, requesterRole, assigneeId ?? null);
  res.status(200).json(new AppResponse("Task assigned successfully", task));
};

export const deleteTaskController = async (req: Request, res: Response): Promise<void> => {
  const taskId = req.params.taskId as string;
  const userId = String(req.user!._id);
  const userRole = req.user!.role;

  await deleteTask(taskId, userId, userRole);
  res.status(200).json(new AppResponse("Task deleted successfully"));
};

export const getMyTasksController = async (req: Request, res: Response): Promise<void> => {
  const userId = String(req.user!._id);
  const tasks = await getMyTasks(userId);
  res.status(200).json(new AppResponse("Success", tasks));
};
