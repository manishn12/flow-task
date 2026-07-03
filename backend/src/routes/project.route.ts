import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { isAuthorized } from "../middlewares/authorize.middleware.js";
import { Permission } from "../constants/permissions.js";
import {
  addMemberController,
  createProjectController,
  deleteProjectController,
  getProjectController,
  getProjectMembersController,
  getProjectsController,
  removeMemberController,
  updateProjectController,
} from "../controllers/project.controller.js";
import {
  createTaskController,
  getTasksController,
} from "../controllers/task.controller.js";

const router = Router();

router.use(isAuthenticated);

router
  .route("/")
  .get(asyncHandler(getProjectsController))
  .post(isAuthorized(Permission.PROJECT_CREATE), asyncHandler(createProjectController));

router
  .route("/:projectId")
  .get(asyncHandler(getProjectController))
  .patch(asyncHandler(updateProjectController))
  .delete(asyncHandler(deleteProjectController));

router
  .route("/:projectId/members")
  .get(asyncHandler(getProjectMembersController))
  .post(asyncHandler(addMemberController));

router
  .route("/:projectId/members/:userId")
  .delete(asyncHandler(removeMemberController));

router
  .route("/:projectId/tasks")
  .get(isAuthorized(Permission.TASK_VIEW), asyncHandler(getTasksController))
  .post(isAuthorized(Permission.TASK_CREATE), asyncHandler(createTaskController));

export default router;
