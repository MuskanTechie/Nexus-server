import express from "express";
import Meeting from "../models/Meeting.js";
import { auth } from "../middleware/auth.js";

const router = express.Router();

function overlaps(aStart, aEnd, bStart, bEnd) {
	return aStart < bEnd && bStart < aEnd;
}

// Create meeting with conflict detection for organizer and participants
router.post("/", auth(), async (req, res) => {
	try {
		const { title, description, participants = [], start, end, location } = req.body;
		if (!title || !start || !end) return res.status(400).json({ message: "Missing required fields" });
		const startDate = new Date(start);
		const endDate = new Date(end);
		if (!(startDate < endDate)) return res.status(400).json({ message: "Invalid time range" });

		const userIds = [req.user.id, ...participants];
		const conflicts = await Meeting.find({
			$or: [
				{ organizer: { $in: userIds } },
				{ participants: { $in: userIds } },
			],
			status: { $in: ["pending", "accepted"] },
			start: { $lt: endDate },
			end: { $gt: startDate },
		});
		if (conflicts.length) return res.status(409).json({ message: "Time conflict detected" });

		const meeting = await Meeting.create({
			title,
			description,
			organizer: req.user.id,
			participants,
			start: startDate,
			end: endDate,
			location,
		});
		res.status(201).json(meeting);
	} catch (err) {
		console.error(err);
		res.status(500).json({ message: "Server error" });
	}
});

// List my meetings (as organizer or participant)
router.get("/", auth(), async (req, res) => {
	const userId = req.user.id;
	const meetings = await Meeting.find({
		$or: [
			{ organizer: userId },
			{ participants: userId },
		],
	}).sort({ start: 1 });
	res.json(meetings);
});

// Accept a meeting (participant)
router.post("/:id/accept", auth(), async (req, res) => {
	const meeting = await Meeting.findById(req.params.id);
	if (!meeting) return res.status(404).json({ message: "Not found" });
	if (!meeting.participants.map(String).includes(String(req.user.id))) {
		return res.status(403).json({ message: "Not a participant" });
	}
	meeting.status = "accepted";
	await meeting.save();
	res.json(meeting);
});

// Reject a meeting (participant)
router.post("/:id/reject", auth(), async (req, res) => {
	const meeting = await Meeting.findById(req.params.id);
	if (!meeting) return res.status(404).json({ message: "Not found" });
	if (!meeting.participants.map(String).includes(String(req.user.id))) {
		return res.status(403).json({ message: "Not a participant" });
	}
	meeting.status = "rejected";
	await meeting.save();
	res.json(meeting);
});

// Cancel a meeting (organizer)
router.post("/:id/cancel", auth(), async (req, res) => {
	const meeting = await Meeting.findById(req.params.id);
	if (!meeting) return res.status(404).json({ message: "Not found" });
	if (String(meeting.organizer) !== String(req.user.id)) {
		return res.status(403).json({ message: "Only organizer can cancel" });
	}
	meeting.status = "cancelled";
	await meeting.save();
	res.json(meeting);
});

export default router;


