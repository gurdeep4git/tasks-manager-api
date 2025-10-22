import { Router } from "express";
import {
  addMembers,
  createProject,
  deleteProject,
  getAllProjects,
  getProjectById,
  getProjectsOfLoggedInUser,
  removeMembers,
  updateProject,
} from "../controllers/projectController.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/").get(getAllProjects);
router.route("/").post(protect, createProject);
router.route("/my-projects").get(protect, getProjectsOfLoggedInUser);
router.route("/:id").get(getProjectById);
router.route("/:id").put(protect, updateProject);
router.route("/:id").delete(protect, deleteProject);
router.route("/:id/members").post(protect, addMembers);
router.route("/:id/members").delete(protect, removeMembers);

export default router;
