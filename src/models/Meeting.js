import mongoose from "mongoose";

const MeetingSchema = new mongoose.Schema({
	title: { type: String, required: true, trim: true },
	description: { type: String, default: "" },
	organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
	participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
	start: { type: Date, required: true },
	end: { type: Date, required: true },
	location: { type: String, default: "" },
	status: { type: String, enum: ["pending", "accepted", "rejected", "cancelled"], default: "pending" },
}, { timestamps: true });

// Useful index to query time ranges
MeetingSchema.index({ start: 1, end: 1 });
MeetingSchema.index({ organizer: 1, start: 1, end: 1 });
MeetingSchema.index({ participants: 1, start: 1, end: 1 });

export default mongoose.model("Meeting", MeetingSchema);


