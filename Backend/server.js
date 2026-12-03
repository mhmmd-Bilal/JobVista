import express from 'express'
import dotenv from 'dotenv'
dotenv.config();
import cookieParser from "cookie-parser";
import connectDb from './config/db.js'
import cors from 'cors'
import path from 'path';
import { notFound, errorHandler } from './Middlewares/errorHandlers.js';
import userRoutes from './Routes/userRoutes.js';
import adminRoutes from './Routes/adminRoutes.js';
import recruiterRoute from './Routes/recruiterRoutes.js';

const port = process.env.PORT || 4000
const currentWorkingDir = path.resolve();
const parentDir = path.dirname(currentWorkingDir);
const app = express()
connectDb()

app.use(express.json());
app.use(express.urlencoded({ limit: "30mb", extended: true }))
app.use(cookieParser())
app.use(express.static("Backend/Public"));



app.use(cors());

app.use('/api/users', userRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/recruiter', recruiterRoute)

if (process.env.NODE_ENV === 'production') {
  const __dirname = path.resolve();
  app.use(express.static(path.join(parentDir, "/frontend/dist")));

  // For any other route, serve the index.html file
  app.get("*", (req, res) =>
    res.sendFile(path.resolve(parentDir, "frontend", "dist", "index.html"))
  );
} else {
  app.get("/", (req, res) => res.send("server is ready "));
}

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const server = app.listen(port, () => {
  console.log(`server started on port ${port}`)
})

import { Server } from "socket.io";
import jwt from "jsonwebtoken";

// The client connects same-origin (Vite proxies /socket.io in dev; Express serves the build in production),
// so CORS only matters for a separately hosted frontend: list it in CLIENT_URL (comma separated).
const io = new Server(server, {
  pingTimeout: 60000,
  cors: {
    origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(",") : ["http://localhost:3000", "http://127.0.0.1:3000"],
    credentials: true,
  },
});
app.set("io", io); // ChatController broadcasts saved messages through this

// Identify the socket from the same httpOnly cookies the REST API uses, never from client-sent ids.
io.engine.use(cookieParser());
io.use((socket, next) => {
  const cookies = socket.request.cookies || {};
  const ids = [];
  for (const [cookie, claim] of [["Userjwt", "userId"], ["RecruiterJwt", "recruiterId"]]) {
    try {
      if (cookies[cookie]) ids.push(String(jwt.verify(cookies[cookie], process.env.JWT_CODE)[claim]));
    } catch {
      // expired or tampered token: ignore it
    }
  }
  if (!ids.length) return next(new Error("Not authorized"));
  socket.data.ids = ids;
  next();
});

io.on("connection", (socket) => {
  // One room per person: every tab they have open receives their messages.
  socket.join(socket.data.ids);
  socket.emit("connected");

  // Typing is relayed straight to the other person's room; chatId lets their client show it in the right conversation.
  const relay = (event) => ({ chatId, to } = {}) => {
    if (chatId && to) socket.to(String(to)).emit(event, { chatId });
  };
  socket.on("typing", relay("typing"));
  socket.on("stop typing", relay("stop typing"));
});
