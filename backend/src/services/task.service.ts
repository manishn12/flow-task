import AppError from "../utils/AppError.js";
import { Permission, RolePermissions } from "../constants/permissions.js";
import {
  createTaskDB,
  findTaskByTaskId,
  findTasksByAssignedTo,
  findTasksByProjectId,
  softDeleteTaskDB,
  updateTaskDB,
} from "../repositories/task.repository.js";
import { findProjectById, incrementTaskCount } from "../repositories/project.repository.js";
import { findMembership } from "../repositories/membership.repository.js";
import { ITask } from "../models/task.model.js";

const assertProjectMember = async (projectId: string, userId: string): Promise<void> => {
  const membership = await findMembership(projectId, userId);
  if (!membership) throw new AppError("Forbidden: You are not a member of this project", 403);
};

export const createTask = async (
  projectId: string,
  userId: string,
  data: Partial<ITask>
): Promise<ITask> => {
  const project = await findProjectById(projectId);
  if (!project) throw new AppError("Project not found", 404);

  await assertProjectMember(projectId, userId);

  const updated = await incrementTaskCount(projectId);
  if (!updated) throw new AppError("Failed to generate task ID", 500);

  const taskId = `${updated.projectKey}-${updated.taskCount}`;
  return await createTaskDB({ ...data, taskId, projectId: projectId as any, createdBy: userId as any });
};

export const getTasksForProject = async (
  projectId: string,
  userId: string,
  filters?: Record<string, unknown>
): Promise<ITask[]> => {
  const project = await findProjectById(projectId);
  if (!project) throw new AppError("Project not found", 404);

  await assertProjectMember(projectId, userId);

  return await findTasksByProjectId(projectId, filters);
};

export const getTaskById = async (
  taskId: string,
  userId: string
): Promise<ITask> => {
  const task = await findTaskByTaskId(taskId);
  if (!task) throw new AppError("Task not found", 404);

  await assertProjectMember(String(task.projectId), userId);

  return task;
};

export const updateTask = async (
  taskId: string,
  userId: string,
  userRole: string,
  data: Partial<ITask>
): Promise<ITask> => {
  const task = await findTaskByTaskId(taskId);
  if (!task) throw new AppError("Task not found", 404);

  await assertProjectMember(String(task.projectId), userId);

  const userPermissions = RolePermissions[userRole] || [];
  const canUpdateAny = userPermissions.includes(Permission.TASK_UPDATE_ANY);
  const canUpdateOwn = userPermissions.includes(Permission.TASK_UPDATE_OWN);

  if (!canUpdateAny && !canUpdateOwn) {
    throw new AppError("Forbidden: You do not have permission to update tasks", 403);
  }

  if (!canUpdateAny && task.createdBy.toString() !== userId) {
    throw new AppError("Forbidden: You can only update your own tasks", 403);
  }

  const updated = await updateTaskDB(String(task._id), data);
  if (!updated) throw new AppError("Failed to update task", 500);
  return updated;
};

export const assignTask = async (
  taskId: string,
  requesterId: string,
  requesterRole: string,
  assigneeId: string | null
): Promise<ITask> => {
  const task = await findTaskByTaskId(taskId);
  if (!task) throw new AppError("Task not found", 404);

  await assertProjectMember(String(task.projectId), requesterId);

  const userPermissions = RolePermissions[requesterRole] || [];
  if (!userPermissions.includes(Permission.TASK_ASSIGN)) {
    throw new AppError("Forbidden: You do not have permission to assign tasks", 403);
  }

  if (assigneeId) {
    const assigneeMembership = await findMembership(String(task.projectId), assigneeId);
    if (!assigneeMembership) throw new AppError("Assignee is not a member of this project", 400);
  }

  const updated = await updateTaskDB(String(task._id), { assignedTo: assigneeId as any });
  if (!updated) throw new AppError("Failed to assign task", 500);
  return updated;
};

export const deleteTask = async (
  taskId: string,
  userId: string,
  userRole: string
): Promise<void> => {
  const task = await findTaskByTaskId(taskId);
  if (!task) throw new AppError("Task not found", 404);

  await assertProjectMember(String(task.projectId), userId);

  const userPermissions = RolePermissions[userRole] || [];
  const canDeleteAny = userPermissions.includes(Permission.TASK_DELETE_ANY);
  const canDeleteOwn = userPermissions.includes(Permission.TASK_DELETE_OWN);

  if (!canDeleteAny && !canDeleteOwn) {
    throw new AppError("Forbidden: You do not have permission to delete tasks", 403);
  }

  if (!canDeleteAny && task.createdBy.toString() !== userId) {
    throw new AppError("Forbidden: You can only delete your own tasks", 403);
  }

  await softDeleteTaskDB(String(task._id));
};

export const getMyTasks = async (userId: string): Promise<ITask[]> => {
  return await findTasksByAssignedTo(userId);
};
