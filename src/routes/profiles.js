import express from "express";
import Profile from "../models/Profile.js";
import { auth } from "../middleware/auth.js"; // ✅ change here

const router = express.Router();

// @route   POST /api/profiles
// @desc    Create or update user profile
// @access  Private
router.post("/", auth(), async (req, res) => {
  try {
    const { bio, startupHistory, investmentHistory, preferences } = req.body;

    let profile = await Profile.findOne({ user: req.user.id });

    if (profile) {
      // Update existing
      profile.bio = bio;
      profile.startupHistory = startupHistory;
      profile.investmentHistory = investmentHistory;
      profile.preferences = preferences;
      await profile.save();
      return res.json(profile);
    }

    // Create new
    profile = new Profile({
      user: req.user.id,
      bio,
      startupHistory,
      investmentHistory,
      preferences
    });
    await profile.save();
    res.json(profile);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET /api/profiles/me
// @desc    Get logged-in user profile
// @access  Private
router.get("/me", auth(), async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id }).populate("user", ["name", "email"]);
    if (!profile) return res.status(404).json({ msg: "Profile not found" });
    res.json(profile);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

export default router;
