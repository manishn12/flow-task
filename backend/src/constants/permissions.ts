import { UserRoles } from "./user.constants.js";

export enum Permission {
  // User management
  USER_VIEW_ALL     = "user:view_all",
  USER_UPDATE_ROLE  = "user:update_role",
  USER_DELETE       = "user:delete",

  // Project management
  PROJECT_CREATE    = "project:create",
  PROJECT_VIEW      = "project:view",
  PROJECT_UPDATE    = "project:update",
  PROJECT_DELETE    = "project:delete",
  PROJECT_MANAGE_MEMBERS = "project:manage_members",

  // Task management
  TASK_CREATE       = "task:create",
  TASK_VIEW         = "task:view",
  TASK_UPDATE_ANY   = "task:update_any",
  TASK_UPDATE_OWN   = "task:update_own",
  TASK_DELETE_ANY   = "task:delete_any",
  TASK_DELETE_OWN   = "task:delete_own",
  TASK_ASSIGN       = "task:assign",

  // Comment management
  COMMENT_CREATE    = "comment:create",
  COMMENT_DELETE_ANY = "comment:delete_any",
  COMMENT_DELETE_OWN = "comment:delete_own",
}

export const RolePermissions: Record<string, Permission[]> = {
  [UserRoles.ADMIN]: [
    // Full user management
    Permission.USER_VIEW_ALL,
    Permission.USER_UPDATE_ROLE,
    Permission.USER_DELETE,

    // Full project management
    Permission.PROJECT_CREATE,
    Permission.PROJECT_VIEW,
    Permission.PROJECT_UPDATE,
    Permission.PROJECT_DELETE,
    Permission.PROJECT_MANAGE_MEMBERS,

    // Full task management
    Permission.TASK_CREATE,
    Permission.TASK_VIEW,
    Permission.TASK_UPDATE_ANY,
    Permission.TASK_UPDATE_OWN,
    Permission.TASK_DELETE_ANY,
    Permission.TASK_DELETE_OWN,
    Permission.TASK_ASSIGN,

    // Full comment management
    Permission.COMMENT_CREATE,
    Permission.COMMENT_DELETE_ANY,
    Permission.COMMENT_DELETE_OWN,
  ],

  [UserRoles.MANAGER]: [
    // No user management

    // Project management (cannot delete)
    Permission.PROJECT_CREATE,
    Permission.PROJECT_VIEW,
    Permission.PROJECT_UPDATE,
    Permission.PROJECT_MANAGE_MEMBERS,

    // Full task management within their projects
    Permission.TASK_CREATE,
    Permission.TASK_VIEW,
    Permission.TASK_UPDATE_ANY,
    Permission.TASK_UPDATE_OWN,
    Permission.TASK_DELETE_ANY,
    Permission.TASK_DELETE_OWN,
    Permission.TASK_ASSIGN,

    // Comment management
    Permission.COMMENT_CREATE,
    Permission.COMMENT_DELETE_ANY,
    Permission.COMMENT_DELETE_OWN,
  ],

  [UserRoles.MEMBER]: [
    // No user management
    // No project management

    // Limited task management
    Permission.TASK_VIEW,
    Permission.TASK_CREATE,
    Permission.TASK_UPDATE_OWN,
    Permission.TASK_DELETE_OWN,

    // Comment management
    Permission.COMMENT_CREATE,
    Permission.COMMENT_DELETE_OWN,
  ],
};
