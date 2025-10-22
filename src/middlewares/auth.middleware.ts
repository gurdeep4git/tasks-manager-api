import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import config from "../config/config.js";
import UserModel from "../models/user.model.js";

interface JwtPayloadWithId extends JwtPayload {
  id: string;
}

export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    console.log("In protect");
    let token;

    if (req.headers?.authorization?.startsWith("Bearer")) {
      token = req.headers?.authorization.split(" ")[1];
    }
    console.log("Token found:", !!token);
    if (!token) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const decode = jwt.verify(token, config.jwtSecret) as JwtPayloadWithId;

    const user = await UserModel.findById(decode.id).select("-password");

    if (!user) {
      console.log("❌ User not found");
      return res
        .status(401)
        .json({ success: false, message: "User not found" });
    }

    (req as any).user = user;
    console.log("✅ User attached, calling next()");

    next();
  } catch (error) {
    next(error);
  }
};
