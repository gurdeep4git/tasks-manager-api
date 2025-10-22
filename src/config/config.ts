import dotenv from "dotenv";

dotenv.config();

interface Config {
  port: number;
  nodeEnv: string;
  jwtSecret: string;
  jwtExpires: string | number;
  mongoURI:string;
}

const config: Config = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET! as string,
  jwtExpires: process.env.JWT_EXPIRE || "1h",
  mongoURI: process.env.MONGO_URI!
};

export default config;
