import AppError from "../utils/AppError.js";
import { Permission, RolePermissions } from "../constants/permissions.js";
import {
  createProjectDB,
  findProjectById,
  findProjectsByIds,
  isProjectKeyTaken,
  softDeleteProjectDB,
  updateProjectDB,
} from "../repositories/project.repository.js";
import {
  createMembershipDB,
  deleteMembershipDB,
  findMembership,
  findMembersByProjectId,
  findMembershipsByUserId,
} from "../repositories/membership.repository.js";
import { IProject } from "../models/project.model.js";
import { IMembership } from "../models/membership.model.js";
import { UserRoles } from "../constants/user.constants.js";

const generateProjectKey = async (title: string): Promise<string> => {
  const words = title.trim().split(/\s+/);
  const baseKey = words.map((w) => w[0].toUpperCase()).join("");

  if (!(await isProjectKeyTaken(baseKey))) return baseKey;

  let i = 2;
  while (await isProjectKeyTaken(`${baseKey}${i}`)) i++;
  return `${baseKey}${i}`;
};

export const createProject = async (
  title: string,
  description: string | undefined,
  userId: string
): Promise<IProject> => {
  const projectKey = await generateProjectKey(title);
  return await createProjectDB({ title, description, projectKey, createdBy: userId as any });
};

export const getProjectsForUser = async (userId: string): Promise<IProject[]> => {
  const memberships = await findMembershipsByUserId(userId);
  const projectIds = memberships.map((m) => m.projectId as any);
  return await findProjectsByIds(projectIds);
};

export const getProjectById = async (
  projectId: string,
  userId: string
): Promise<IProject> => {
  const project = await findProjectById(projectId);
  if (!project) throw new AppError("Project not found", 404);

  const membership = await findMembership(projectId, userId);
  if (!membership) throw new AppError("Forbidden: You are not a member of this project", 403);

  return project;
};

export const updateProject = async (
  projectId: string,
  userId: string,
  userRole: string,
  data: Partial<Pick<IProject, "title" | "description" | "status" | "task_statuses">>
): Promise<IProject> => {
  const project = await findProjectById(projectId);
  if (!project) throw new AppError("Project not found", 404);

  const membership = await findMembership(projectId, userId);
  if (!membership) throw new AppError("Forbidden: You are not a member of this project", 403);

  const userPermissions = RolePermissions[userRole] || [];
  if (!userPermissions.includes(Permission.PROJECT_UPDATE)) {
    throw new AppError("Forbidden: You do not have permission to update this project", 403);
  }

  const updated = await updateProjectDB(projectId, data);
  if (!updated) throw new AppError("Failed to update project", 500);
  return updated;
};

export const deleteProject = async (
  projectId: string,
  userId: string,
  userRole: string
): Promise<void> => {
  const project = await findProjectById(projectId);
  if (!project) throw new AppError("Project not found", 404);

  const userPermissions = RolePermissions[userRole] || [];
  if (!userPermissions.includes(Permission.PROJECT_DELETE)) {
    throw new AppError("Forbidden: You do not have permission to delete this project", 403);
  }

  await softDeleteProjectDB(projectId);
};

export const addMember = async (
  projectId: string,
  requesterId: string,
  requesterRole: string,
  targetUserId: string,
  memberRole: string = UserRoles.MEMBER
): Promise<IMembership> => {
  const project = await findProjectById(projectId);
  if (!project) throw new AppError("Project not found", 404);

  const requesterMembership = await findMembership(projectId, requesterId);
  if (!requesterMembership) throw new AppError("Forbidden: You are not a member of this project", 403);

  const userPermissions = RolePermissions[requesterRole] || [];
  if (!userPermissions.includes(Permission.PROJECT_MANAGE_MEMBERS)) {
    throw new AppError("Forbidden: You do not have permission to manage members", 403);
  }

  const existing = await findMembership(projectId, targetUserId);
  if (existing) throw new AppError("User is already a member of this project", 409);

  return await createMembershipDB({ projectId: projectId as any, userId: targetUserId as any, role: memberRole });
};

export const removeMember = async (
  projectId: string,
  requesterId: string,
  requesterRole: string,
  targetUserId: string
): Promise<void> => {
  const project = await findProjectById(projectId);
  if (!project) throw new AppError("Project not found", 404);

  const requesterMembership = await findMembership(projectId, requesterId);
  if (!requesterMembership) throw new AppError("Forbidden: You are not a member of this project", 403);

  const userPermissions = RolePermissions[requesterRole] || [];
  if (!userPermissions.includes(Permission.PROJECT_MANAGE_MEMBERS)) {
    throw new AppError("Forbidden: You do not have permission to manage members", 403);
  }

  const targetMembership = await findMembership(projectId, targetUserId);
  if (!targetMembership) throw new AppError("User is not a member of this project", 404);

  await deleteMembershipDB(projectId, targetUserId);
};

export const getProjectMembers = async (
  projectId: string,
  userId: string
): Promise<IMembership[]> => {
  const project = await findProjectById(projectId);
  if (!project) throw new AppError("Project not found", 404);

  const membership = await findMembership(projectId, userId);
  if (!membership) throw new AppError("Forbidden: You are not a member of this project", 403);

  return await findMembersByProjectId(projectId);
};
