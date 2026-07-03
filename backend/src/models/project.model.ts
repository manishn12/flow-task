import { Schema, model, Document, Types } from 'mongoose';

export interface ITaskStatus {
  status: string;
  bgColor: string;
  order: number;
  isDefault: boolean;
}

export interface IProject extends Document {
  title: string;
  description?: string;
  projectKey: string;
  status: string;
  taskCount: number;
  task_statuses: ITaskStatus[];
  isArchived: boolean;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const TaskStatusSchema = new Schema<ITaskStatus>({
  status: {
    type: String,
    required: true,
  },
  bgColor: {
    type: String,
    required: true,
  },
  order: {
    type: Number,
    required: true,
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
}, { _id: false });

const DEFAULT_TASK_STATUSES: ITaskStatus[] = [
  { status: 'To Do',       bgColor: '#e2e8f0', order: 0, isDefault: true  },
  { status: 'In Progress', bgColor: '#bfdbfe', order: 1, isDefault: false },
  { status: 'Testing',     bgColor: '#fef08a', order: 2, isDefault: false },
  { status: 'Done',        bgColor: '#bbf7d0', order: 3, isDefault: false },
];

const ProjectSchema = new Schema<IProject>({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: [2, 'Title must be at least 2 characters long'],
    maxlength: [100, 'Title cannot exceed 100 characters'],
  },
  description: {
    type: String,
    default: null,
  },
  projectKey: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['active', 'archived', 'completed'],
    default: 'active',
  },
  taskCount: {
    type: Number,
    default: 0,
  },
  task_statuses: {
    type: [TaskStatusSchema],
    default: DEFAULT_TASK_STATUSES,
  },
  isArchived: {
    type: Boolean,
    default: false,
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true });

const Project = model<IProject>('Project', ProjectSchema);
export default Project;
