import { Schema, model, Document, Types } from 'mongoose';

export interface IPriority {
  level: number;
  label: string;
}

export interface ITask extends Document {
  taskId: string;
  title: string;
  description?: Record<string, unknown>;
  status: string;
  priority: IPriority;
  projectId: Types.ObjectId;
  assignedTo?: Types.ObjectId | null;
  reviewers: Types.ObjectId[];
  dueDate?: Date | null;
  isArchived: boolean;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export const DEFAULT_PRIORITIES: IPriority[] = [
  { level: 0,   label: 'Blocker' },
  { level: 1,   label: 'Major'   },
  { level: 2,   label: 'Minor'   },
  { level: 999, label: 'None'    },
];

const PrioritySchema = new Schema<IPriority>({
  level: {
    type: Number,
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
}, { _id: false });

const TaskSchema = new Schema<ITask>({
  taskId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: [2, 'Title must be at least 2 characters long'],
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  description: {
    type: Schema.Types.Mixed,
    default: null,
  },
  status: {
    type: String,
    required: true,
  },
  priority: {
    type: PrioritySchema,
    default: { level: 999, label: 'None' },
  },
  projectId: {
    type: Schema.Types.ObjectId,
    ref: 'Project',
    required: true,
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  reviewers: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
  }],
  dueDate: {
    type: Date,
    default: null,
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

TaskSchema.index({ taskId: 1 }, { unique: true });
TaskSchema.index({ projectId: 1 });
TaskSchema.index({ assignedTo: 1 });

const Task = model<ITask>('Task', TaskSchema);
export default Task;
