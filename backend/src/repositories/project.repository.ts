import { Types } from "mongoose";
import Project, { IProject } from "../models/project.model.js";

export const findProjectById = async (id: string): Promise<IProject | null> => {
  return await Project.findOne({ _id: id, isArchived: false });
};

export const findProjectsByIds = async (ids: Types.ObjectId[]): Promise<IProject[]> => {
  return await Project.find({ _id: { $in: ids }, isArchived: false });
};

export const createProjectDB = async (data: Partial<IProject>): Promise<IProject> => {
  return await new Project(data).save();
};

export const updateProjectDB = async (id: string, data: Partial<IProject>): Promise<IProject | null> => {
  return await Project.findByIdAndUpdate(id, data, { new: true });
};

export const softDeleteProjectDB = async (id: string): Promise<void> => {
  await Project.findByIdAndUpdate(id, { isArchived: true });
};

export const isProjectKeyTaken = async (key: string): Promise<boolean> => {
  return !!(await Project.findOne({ projectKey: key }));
};

export const incrementTaskCount = async (projectId: string): Promise<IProject | null> => {
  return await Project.findByIdAndUpdate(
    projectId,
    { $inc: { taskCount: 1 } },
    { new: true }
  );
};
