import { Schema, model, Document, Types } from 'mongoose';

export interface IReaction {
  emoji: string;
  userId: Types.ObjectId;
}

export interface IComment extends Document {
  content: Record<string, unknown>;
  taskId: Types.ObjectId;
  userId: Types.ObjectId;
  reactions: IReaction[];
  isEdited: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ReactionSchema = new Schema<IReaction>({
  emoji: {
    type: String,
    required: true,
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { _id: false });

const CommentSchema = new Schema<IComment>({
  content: {
    type: Schema.Types.Mixed,
    required: true,
  },
  taskId: {
    type: Schema.Types.ObjectId,
    ref: 'Task',
    required: true,
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  reactions: {
    type: [ReactionSchema],
    default: [],
  },
  isEdited: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

CommentSchema.index({ taskId: 1 });

const Comment = model<IComment>('Comment', CommentSchema);
export default Comment;
