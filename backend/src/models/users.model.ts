import {Schema, model, Document } from 'mongoose';
import { UserRoles } from '../constants/user.constants.js';
import bcrypt from 'bcrypt';

export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
  profileImageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  loginAttempts: number;
  lockUntil?: Date | null;
  resetPasswordToken?: string | null;
  resetPasswordExpires?: Date | null;
  backOffFactor: number;
  refreshToken?: string | null;
  refreshTokenExpires?: Date | null;
  providers: Array<{provider: string, providerProfileId: string, lastUsed: Date}>
  getFullName: () => string;
  comparePassword: (newPassword: string) => Promise<boolean>;
  isLocked: () => boolean;
  changePassword: (newPassword: string) => Promise<void>;
}

const UserSchema = new Schema<IUser>({
  firstName: {
    type: String,
    required: true,
    minlength: [2, 'First name must be at least 2 characters long'],
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: true,
    minlength: [2, 'Last name must be at least 2 characters long'],
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/.+\@.+\..+/, 'Please fill a valid email address']
  },
  password: {
    type: String,
    required: function (this: IUser) {
      return !this.providers || this.providers.length === 0;
    },
    select: false,
  },
  role: {
    type: String,
    enum: Object.values(UserRoles),
    default: UserRoles.MEMBER,
    required: true,
  },
  profileImageUrl: {
    type: String,
    default: null,
  },
  loginAttempts: {
    type: Number,
    default: 0,
  },
  lockUntil: {
    type: Date,
    default: null,
  },
  resetPasswordToken: {
    type: String,
    default: null,
  },
  resetPasswordExpires: {
    type: Date,
    default: null,
  },
  backOffFactor: {
    type: Number,
    default: 1,
  },
  refreshToken: {
    type: String,
    default: null,
  },
  refreshTokenExpires: {
    type: Date,
    default: null,
  },
  providers: {
    type: [{
      provider: { type: String, required: true },
      providerProfileId: { type: String, required: true },
      lastUsed: { type: Date, required: true },
      _id: false,
    }],
    default: [],
  },
}, { timestamps: true });

UserSchema.pre<IUser>('save', async function(){
  if(!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
})

UserSchema.methods.getFullName = function(){
  return `${this.firstName} ${this.lastName}`;
}

UserSchema.methods.comparePassword = async function(newPassword: string) {
  return await bcrypt.compare(newPassword, this.password);
}

UserSchema.methods.isLocked = function() {
  return this.lockUntil && this.lockUntil > Date.now();
}

UserSchema.methods.changePassword = async function(newPassword: string){
  this.password = newPassword;
  await this.save();
}

const User = model<IUser>('User', UserSchema);
export default User;
