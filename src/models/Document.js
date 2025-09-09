import mongoose from "mongoose";

const SignatureSchema = new mongoose.Schema({
	user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
	imageUrl: { type: String, required: true },
	createdAt: { type: Date, default: Date.now },
}, { _id: false });

const DocumentSchema = new mongoose.Schema({
	uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
	originalName: { type: String, required: true },
	mimeType: { type: String, required: true },
	size: { type: Number, required: true },
	url: { type: String, required: true },
	version: { type: Number, default: 1 },
	status: { type: String, enum: ["draft", "review", "signed"], default: "draft" },
	signatures: [SignatureSchema],
}, { timestamps: true });

export default mongoose.model("Document", DocumentSchema);


