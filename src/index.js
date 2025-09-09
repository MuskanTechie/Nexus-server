import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import profileRoutes from "./routes/profiles.js";
import dashRoutes from "./routes/dashboard.js";
import docRoutes from "./routes/documents.js";
import meetingRoutes from "./routes/meetings.js";
import { createServer } from "http";
import path from "path";
import { Server } from "socket.io";

dotenv.config();
const app = express();

app.use(express.json());
app.use(morgan("dev"));
const CLIENT_ORIGIN = process.env.CLIENT_URL || "http://localhost:5173";
const corsOrigin = process.env.NODE_ENV === "production" ? CLIENT_ORIGIN : true;
app.use(cors({ origin: corsOrigin, credentials: true }));

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/dashboard", dashRoutes);
app.use("/api/documents", docRoutes);
app.use("/api/meetings", meetingRoutes);

const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);
// Serve static uploads
const uploadsPath = path.resolve(process.cwd(), "uploads");
app.use("/uploads", express.static(uploadsPath));

// Socket.IO signaling server for WebRTC
const io = new Server(httpServer, {
	cors: {
		origin: process.env.CLIENT_URL,
		credentials: true,
	},
});

io.on("connection", (socket) => {
	let currentRoomId = null;

	socket.on("join-room", ({ roomId }) => {
		currentRoomId = roomId;
		socket.join(roomId);
		// Notify existing peers in the room that a new user joined
		socket.to(roomId).emit("user-joined", { socketId: socket.id });
	});

	// Relay SDP offer to a specific peer
	socket.on("offer", ({ to, sdp }) => {
		if (to && sdp) {
			socket.to(to).emit("offer", { from: socket.id, sdp });
		}
	});

	// Relay SDP answer to a specific peer
	socket.on("answer", ({ to, sdp }) => {
		if (to && sdp) {
			socket.to(to).emit("answer", { from: socket.id, sdp });
		}
	});

	// Relay ICE candidates to a specific peer
	socket.on("ice-candidate", ({ to, candidate }) => {
		if (to && candidate) {
			socket.to(to).emit("ice-candidate", { from: socket.id, candidate });
		}
	});

	// Leave room and notify others
	socket.on("leave-room", () => {
		if (currentRoomId) {
			socket.leave(currentRoomId);
			socket.to(currentRoomId).emit("user-left", { socketId: socket.id });
			currentRoomId = null;
		}
	});

	socket.on("disconnect", () => {
		if (currentRoomId) {
			socket.to(currentRoomId).emit("user-left", { socketId: socket.id });
		}
	});
});


// Connect to MongoDB & start server
connectDB(process.env.MONGO_URI)
  .then(() => {
    httpServer.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("DB connect failed:", err);
    process.exit(1);
  });
