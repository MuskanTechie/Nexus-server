import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { auth } from "../middleware/auth.js";
import Document from "../models/Document.js";

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.resolve(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const storage = multer.diskStorage({
	destination: function (_req, _file, cb) {
		cb(null, uploadsDir);
	},
	filename: function (_req, file, cb) {
		const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
		const ext = path.extname(file.originalname);
		cb(null, unique + ext);
	},
});

const upload = multer({ storage });

// List documents (current user)
router.get("/", auth(), async (req, res) => {
	const docs = await Document.find({ uploadedBy: req.user.id }).sort({ createdAt: -1 });
	res.json(docs);
});

// Upload new document
router.post("/upload", auth(), upload.single("file"), async (req, res) => {
	if (!req.file) return res.status(400).json({ message: "No file uploaded" });
	const file = req.file;
	const url = `/uploads/${file.filename}`;
	const doc = await Document.create({
		uploadedBy: req.user.id,
		originalName: file.originalname,
		mimeType: file.mimetype,
		size: file.size,
		url,
	});
	res.status(201).json(doc);
});

// Upload signature image linked to document
router.post("/:id/signature", auth(), upload.single("signature"), async (req, res) => {
	const { id } = req.params;
	const doc = await Document.findById(id);
	if (!doc) return res.status(404).json({ message: "Document not found" });
	if (!req.file) return res.status(400).json({ message: "No signature uploaded" });
	const imgUrl = `/uploads/${req.file.filename}`;
	doc.signatures.push({ user: req.user.id, imageUrl: imgUrl });
	await doc.save();
	res.json(doc);
});

export default router;


