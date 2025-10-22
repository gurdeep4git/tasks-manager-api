import type { NextFunction, Request, Response } from "express";
import ProjectModel from "../models/project.model.js";
import mongoose from "mongoose";
import UserModel from "../models/user.model.js";

export const getAllProjects = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const projects = await ProjectModel.find().populate("owner", "name email");
    res.status(200).json({
      success: true,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id;

    const project = await ProjectModel.findById(id).populate(
      "owner",
      "name email"
    );

    if (!project) {
      res.status(404).json({
        success: false,
        message: `Project with ${id} not found`,
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const getProjectsOfLoggedInUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    //@ts-ignore
    const userId = req.user._id;

    const projects = await ProjectModel.find({
      $or: [{ owner: userId }, { members: userId }],
    })
      .populate("owner", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

export const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    //@ts-ignore
    const userId = req.user._id;

    //set the owner to be send in db as loggedin user which comes from middleware (protect)
    req.body.owner = userId;

    const project = await ProjectModel.create(req.body);

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    //@ts-ignore
    const userId = req.user._id;
    //@ts-ignore
    const role = req.user.role;
    const id = req.params.id;

    let project = await ProjectModel.findById(id);

    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: `Project ${id} not found` });
    }

    // Only project owner and admin can update the project
    if (project.owner.toString() !== userId.toString() && role !== "admin") {
      return res.status(401).json({
        success: false,
        message: `Unauthorized to perform this action`,
      });
    }

    project = await ProjectModel.findOneAndUpdate({ _id: id }, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    //@ts-ignore
    const userId = req.user._id;
    //@ts-ignore
    const role = req.user.role;
    const id = req.params.id;

    let project = await ProjectModel.findById(id);

    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: `Project ${id} not found` });
    }

    // Only project owner and admin can update the project
    if (project.owner.toString() !== userId.toString() && role !== "admin") {
      return res.status(401).json({
        success: false,
        message: `Unauthorized to perform this action`,
      });
    }

    await project.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

export const addMembers = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    //@ts-ignore
    const userId = req.user._id;
    //@ts-ignore
    const role = req.user.role;

    const { members } = req.body;
    const {id} = req.params;


    // Validate projectId
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or missing projectId" });
    }

    // Validate input
    if (!Array.isArray(members) || members.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Members must be a non-empty array of user IDs",
      });
    }

    let project = await ProjectModel.findById(id);
    // Validate if project exists
    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: `Project ${id} not found` });
    }

    // Only project owner and admin can update the project
    if (project.owner.toString() !== userId.toString() && role !== "admin") {
      return res.status(401).json({
        success: false,
        message: `Unauthorized to perform this action`,
      });
    }

    // Check if members are valid users
    const memberObjectIds = members.map(
      (id) => new mongoose.Types.ObjectId(id)
    );

    // Validate that all member IDs exist in the User collection
    const validUsers = await UserModel.find(
      { _id: { $in: memberObjectIds } },
      "_id"
    );
    const validUserIds = validUsers.map((u) => u.id.toString());

    // Check if any invalid user IDs were provided
    const invalidIds = members.filter((id) => !validUserIds.includes(id));
    if (invalidIds.length > 0) {
      return res.status(404).json({
        success: false,
        message: `User(s) not found: ${invalidIds.join(", ")}`,
      });
    }

    // Filter out duplicates (already in project)
    const existingMemberIds = project.members.map((id) => id.toString());
    const newMembers = validUserIds.filter(
      (id) => !existingMemberIds.includes(id)
    );

    if (newMembers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "All users are already members of this project",
      });
    }

    // Add new members
    project.members.push(...newMembers);
    await project.save();

    res.status(200).json({
      success: true,
      message: "Members added successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const removeMembers = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    //@ts-ignore
    const userId = req.user._id;
    //@ts-ignore
    const role = req.user.role;

    const { members } = req.body;
    const {id} = req.params;


    // Validate projectId
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or missing projectId" });
    }

    // Validate input
    if (!Array.isArray(members) || members.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Members must be a non-empty array of user IDs",
      });
    }

    let project = await ProjectModel.findById(id);
    // Validate if project exists
    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: `Project ${id} not found` });
    }

    // Only project owner and admin can update the project
    if (project.owner.toString() !== userId.toString() && role !== "admin") {
      return res.status(401).json({
        success: false,
        message: `Unauthorized to perform this action`,
      });
    }

    // Check if members are valid users
    const memberObjectIds = members.map(
      (id) => new mongoose.Types.ObjectId(id)
    );

    // Validate that all member IDs exist in the User collection
    const validUsers = await UserModel.find(
      { _id: { $in: memberObjectIds } },
      "_id"
    );
    const validUserIds = validUsers.map((u) => u.id.toString());

    // Check if any invalid user IDs were provided
    const invalidIds = members.filter((id) => !validUserIds.includes(id));
    
    if (invalidIds.length > 0) {
      return res.status(404).json({
        success: false,
        message: `User(s) not found: ${invalidIds.join(", ")}`,
      });
    }

    // Filter out duplicates (already in project)
    const existingMemberIds = project.members.map((id) => id.toString());
    const membersToRemove = validUserIds.filter(
      (id) => existingMemberIds.includes(id)
    );

    if (membersToRemove.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No matching members found to remove",
      });
    }

    // Add new members
     project.members = project.members.filter(
      m => !membersToRemove.includes(m.toString())
    );

    await project.save();

    res.status(200).json({
      success: true,
      message: "Members removed successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};
