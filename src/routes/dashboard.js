import express from "express";
import { auth, permitRoles } from "../middleware/auth.js";

const router = express.Router();

router.get("/investor", auth(), permitRoles("investor"), (req, res) => {
  // placeholder data
  res.json({ message: "Investor dashboard data", userId: req.user.id });
});

router.get("/entrepreneur", auth(), permitRoles("entrepreneur"), (req, res) => {
  res.json({ message: "Entrepreneur dashboard data", userId: req.user.id });
});

export default router;
