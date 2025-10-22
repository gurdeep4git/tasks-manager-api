import mongoose from "mongoose";
import config from "./config/config.js";

export const connectDatabase = async () => {
    const connection = await mongoose.connect(config.mongoURI);
    console.log(`Database connected : ${connection.connection.host}`)
}