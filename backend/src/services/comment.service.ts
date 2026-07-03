import AppError from "../utils/AppError.js";
import { Permission, RolePermissions } from "../constants/permissions.js";
import {
  createCommentDB,
  deleteCommentDB,
  findCommentById,
  findCommentsByTaskId,
  updateCommentDB,
} from "../repositories/comment.repository.js";
import { findTaskByTaskId } from "../repositories/task.repository.js";
import { findMembership } from "../repositories/membership.repository.js";
import { IComment } from "../models/comment.model.js";

export const createComment = async (
  taskId: string,
  userId: string,
  content: Record<string, unknown>
): Promise<IComment> => {
  const task = await findTaskByTaskId(taskId);
  if (!task) throw new AppError("Task not found", 404);

  const membership = await findMembership(String(task.projectId), userId);
  if (!membership) throw new AppError("Forbidden: You are not a member of this project", 403);

  return await createCommentDB({ taskId: task._id as any, userId: userId as any, content });
};

export const getCommentsByTask = async (
  taskId: string,
  userId: string
): Promise<IComment[]> => {
  const task = await findTaskByTaskId(taskId);
  if (!task) throw new AppError("Task not found", 404);

  const membership = await findMembership(String(task.projectId), userId);
  if (!membership) throw new AppError("Forbidden: You are not a member of this project", 403);

  return await findCommentsByTaskId(String(task._id));
};

export const updateComment = async (
  commentId: string,
  userId: string,
  content: Record<string, unknown>
): Promise<IComment> => {
  const comment = await findCommentById(commentId);
  if (!comment) throw new AppError("Comment not found", 404);

  if (comment.userId.toString() !== userId) {
    throw new AppError("Forbidden: You can only edit your own comments", 403);
  }

  const updated = await updateCommentDB(commentId, { content, isEdited: true });
  if (!updated) throw new AppError("Failed to update comment", 500);
  return updated;
};

export const deleteComment = async (
  commentId: string,
  userId: string,
  userRole: string
): Promise<void> => {
  const comment = await findCommentById(commentId);
  if (!comment) throw new AppError("Comment not found", 404);

  const userPermissions = RolePermissions[userRole] || [];
  const canDeleteAny = userPermissions.includes(Permission.COMMENT_DELETE_ANY);
  const canDeleteOwn = userPermissions.includes(Permission.COMMENT_DELETE_OWN);

  if (!canDeleteAny && !canDeleteOwn) {
    throw new AppError("Forbidden: You do not have permission to delete comments", 403);
  }

  if (!canDeleteAny && comment.userId.toString() !== userId) {
    throw new AppError("Forbidden: You can only delete your own comments", 403);
  }

  await deleteCommentDB(commentId);
};
