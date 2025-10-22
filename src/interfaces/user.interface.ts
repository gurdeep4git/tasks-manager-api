import { Document, Types } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  avatar: string;
  role:string;
  createdAt: Date;
}

export interface IUserMethods {
  getSignedJWTToken(): string;
  comparePassword(password:string):Promise<any>
}

// Combine both to make a full document type
export type UserDocument = Document<unknown, {}, IUser> &
  IUser &
  IUserMethods & {
    _id: Types.ObjectId;
  };
