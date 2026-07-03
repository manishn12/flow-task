import { Schema, model, Document, Types } from 'mongoose';
import { UserRoles } from '../constants/user.constants.js';

export interface IMembership extends Document {
  projectId: Types.ObjectId;
  userId: Types.ObjectId;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

const MembershipSchema = new Schema<IMembership>({
  projectId: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  role: {
    type: String,
    enum: Object.values(UserRoles),
    default: UserRoles.MEMBER,
    required: true,
  },
}, { timestamps: true });

MembershipSchema.index({ projectId: 1, userId: 1 }, { unique: true });
MembershipSchema.index({ userId: 1 });

const Membership = model<IMembership>('Membership', MembershipSchema);
export default Membership;
