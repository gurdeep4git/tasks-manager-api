import express from "express";
import auth from "./routes/auth.route.js";
import project from "./routes/project.route.js";
import { connectDatabase } from "./db.js";

const app = express();

//Connect Database
connectDatabase();

// Body parser
app.use(express.json());

// Mount routers
app.use("/api/v1/auth", auth);
app.use("/api/v1/projects", project);

export default app;
