import { Request, Response } from "express";
import AppResponse from "../utils/AppResponse.js";
import {
  createComment,
  deleteComment,
  getCommentsByTask,
  updateComment,
} from "../services/comment.service.js";

export const createCommentController = async (req: Request, res: Response): Promise<void> => {
  const taskId = req.params.taskId as string;
  const userId = String(req.user!._id);
  const { content } = req.body;

  const comment = await createComment(taskId, userId, content);
  res.status(201).json(new AppResponse("Comment added successfully", comment));
};

export const getCommentsController = async (req: Request, res: Response): Promise<void> => {
  const taskId = req.params.taskId as string;
  const userId = String(req.user!._id);

  const comments = await getCommentsByTask(taskId, userId);
  res.status(200).json(new AppResponse("Success", comments));
};

export const updateCommentController = async (req: Request, res: Response): Promise<void> => {
  const commentId = req.params.commentId as string;
  const userId = String(req.user!._id);
  const { content } = req.body;

  const comment = await updateComment(commentId, userId, content);
  res.status(200).json(new AppResponse("Comment updated successfully", comment));
};

export const deleteCommentController = async (req: Request, res: Response): Promise<void> => {
  const commentId = req.params.commentId as string;
  const userId = String(req.user!._id);
  const userRole = req.user!.role;

  await deleteComment(commentId, userId, userRole);
  res.status(200).json(new AppResponse("Comment deleted successfully"));
};
