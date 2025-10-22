import type { Types } from "mongoose";
import type { IUser } from "./user.interface.js";

export interface IProject extends Document{
    name:string;
    description:string;
    owner:Types.ObjectId | IUser;
    members:Array<Types.ObjectId | IUser>;
    createdAt:Date;
}