import Comment, { IComment } from "../models/comment.model.js";

export const findCommentsByTaskId = async (taskId: string): Promise<IComment[]> => {
  return await Comment.find({ taskId })
    .sort({ createdAt: -1 }) // Sort by newest first
    .populate('userId', 'firstName lastName profileImageUrl');
};

export const findCommentById = async (id: string): Promise<IComment | null> => {
  return await Comment.findById(id);
};

export const createCommentDB = async (data: Partial<IComment>): Promise<IComment> => {
  return await new Comment(data).save();
};

export const updateCommentDB = async (id: string, data: Partial<IComment>): Promise<IComment | null> => {
  return await Comment.findByIdAndUpdate(id, data, { new: true });
};

export const deleteCommentDB = async (id: string): Promise<void> => {
  await Comment.findByIdAndDelete(id);
};
