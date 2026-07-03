import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { isAuthorized } from "../middlewares/authorize.middleware.js";
import { Permission } from "../constants/permissions.js";
import {
  assignTaskController,
  deleteTaskController,
  getMyTasksController,
  getTaskController,
  updateTaskController,
} from "../controllers/task.controller.js";
import {
  createCommentController,
  deleteCommentController,
  getCommentsController,
  updateCommentController,
} from "../controllers/comment.controller.js";

const router = Router();

router.use(isAuthenticated);

router.get("/my", asyncHandler(getMyTasksController));

router
  .route("/:taskId")
  .get(isAuthorized(Permission.TASK_VIEW), asyncHandler(getTaskController))
  .patch(isAuthorized(Permission.TASK_UPDATE_OWN), asyncHandler(updateTaskController))
  .delete(isAuthorized(Permission.TASK_DELETE_OWN), asyncHandler(deleteTaskController));

router.patch("/:taskId/assign", isAuthorized(Permission.TASK_ASSIGN), asyncHandler(assignTaskController));

router
  .route("/:taskId/comments")
  .get(isAuthorized(Permission.TASK_VIEW), asyncHandler(getCommentsController))
  .post(isAuthorized(Permission.COMMENT_CREATE), asyncHandler(createCommentController));

router
  .route("/:taskId/comments/:commentId")
  .patch(isAuthorized(Permission.COMMENT_CREATE), asyncHandler(updateCommentController))
  .delete(isAuthorized(Permission.COMMENT_DELETE_OWN), asyncHandler(deleteCommentController));

export default router;
