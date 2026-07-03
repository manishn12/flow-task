import { Request, Response } from "express";
import AppResponse from "../utils/AppResponse.js";
import {
  addMember,
  createProject,
  deleteProject,
  getProjectById,
  getProjectMembers,
  getProjectsForUser,
  removeMember,
  updateProject,
} from "../services/project.service.js";

export const createProjectController = async (req: Request, res: Response): Promise<void> => {
  const { title, description } = req.body;
  const userId = String(req.user!._id);

  const project = await createProject(title, description, userId);
  res.status(201).json(new AppResponse("Project created successfully", project));
};

export const getProjectsController = async (req: Request, res: Response): Promise<void> => {
  const userId = String(req.user!._id);
  const projects = await getProjectsForUser(userId);
  res.status(200).json(new AppResponse("Success", projects));
};

export const getProjectController = async (req: Request, res: Response): Promise<void> => {
  const projectId = req.params.projectId as string;
  const userId = String(req.user!._id);
  const project = await getProjectById(projectId, userId);
  res.status(200).json(new AppResponse("Success", project));
};

export const updateProjectController = async (req: Request, res: Response): Promise<void> => {
  const projectId = req.params.projectId as string;
  const userId = String(req.user!._id);
  const userRole = req.user!.role;

  const project = await updateProject(projectId, userId, userRole, req.body);
  res.status(200).json(new AppResponse("Project updated successfully", project));
};

export const deleteProjectController = async (req: Request, res: Response): Promise<void> => {
  const projectId = req.params.projectId as string;
  const userId = String(req.user!._id);
  const userRole = req.user!.role;

  await deleteProject(projectId, userId, userRole);
  res.status(200).json(new AppResponse("Project deleted successfully"));
};

export const addMemberController = async (req: Request, res: Response): Promise<void> => {
  const projectId = req.params.projectId as string;
  const { userId: targetUserId, role } = req.body;
  const requesterId = String(req.user!._id);
  const requesterRole = req.user!.role;

  const membership = await addMember(projectId, requesterId, requesterRole, targetUserId, role);
  res.status(201).json(new AppResponse("Member added successfully", membership));
};

export const removeMemberController = async (req: Request, res: Response): Promise<void> => {
  const projectId = req.params.projectId as string;
  const targetUserId = req.params.userId as string;
  const requesterId = String(req.user!._id);
  const requesterRole = req.user!.role;

  await removeMember(projectId, requesterId, requesterRole, targetUserId);
  res.status(200).json(new AppResponse("Member removed successfully"));
};

export const getProjectMembersController = async (req: Request, res: Response): Promise<void> => {
  const projectId = req.params.projectId as string;
  const userId = String(req.user!._id);

  const members = await getProjectMembers(projectId, userId);
  res.status(200).json(new AppResponse("Success", members));
};
