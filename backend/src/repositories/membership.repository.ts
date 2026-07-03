import Membership, { IMembership } from "../models/membership.model.js";

export const findMembership = async (projectId: string, userId: string): Promise<IMembership | null> => {
  return await Membership.findOne({ projectId, userId });
};

export const findMembershipsByUserId = async (userId: string): Promise<IMembership[]> => {
  return await Membership.find({ userId });
};

export const findMembersByProjectId = async (projectId: string): Promise<IMembership[]> => {
  return await Membership.find({ projectId }).populate('userId', 'firstName lastName email profileImageUrl');
};

export const createMembershipDB = async (data: Partial<IMembership>): Promise<IMembership> => {
  return await new Membership(data).save();
};

export const deleteMembershipDB = async (projectId: string, userId: string): Promise<void> => {
  await Membership.findOneAndDelete({ projectId, userId });
};
