import { Model, Schema, model } from "mongoose";
import type { IUser, IUserMethods } from "../interfaces/user.interface.js";
import jwt, { type Secret, type SignOptions } from "jsonwebtoken";
import bcrypt from "bcryptjs";
import config from "../config/config.js";

const userSchema = new Schema<IUser, Model<IUser, {}, IUserMethods>>({
  name: { type: String, required: [true, "Please add a name"] },
  email: {
    type: String,
    required: [true, "Please add a email"],
    unique: true,
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      "Please add a valid email",
    ],
  },
  password: {
    type: String,
    required: [true, "Please add a password"],
    minLength: 6,
  },
  avatar: { type: String, default: "no-photo.jpg" },
  role: {
    type: String,
    default: "user",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

userSchema.pre('save', async function(next){
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
})

userSchema.methods.getSignedJWTToken = function (): string {
  const payload = { id: this._id.toString() };

  const options: SignOptions = {
    expiresIn: config.jwtExpires,
  } as SignOptions;

  return jwt.sign(payload, config.jwtSecret as Secret, options);
};

userSchema.methods.comparePassword = async function (
  enteredPassword: string
): Promise<any> {
  return await bcrypt.compare(enteredPassword, this.password);
};

const UserModel = model<IUser, Model<IUser, {}, IUserMethods>>(
  "User",
  userSchema
);

export default UserModel;
