import mongoose, { model, Schema } from "mongoose";
import type { IProject } from "../interfaces/project.interface.js";

const projectSchema = new Schema<IProject>({
  name: {
    type: String,
    required: [true, "Please add a name"],
  },
  description: {
    type: String,
    required: [true, "Please add a description"],
  },
  owner: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
  members: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "User",
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const ProjectModel = model<IProject>("Project", projectSchema);

export default ProjectModel;
