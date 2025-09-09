import mongoose from "mongoose";

const StartupHistorySchema = new mongoose.Schema({
  name: String,
  stage: String,
  description: String,
  website: String
}, { _id: false });

const InvestmentHistorySchema = new mongoose.Schema({
  company: String,
  amount: Number,
  round: String,
  notes: String
}, { _id: false });

const PreferencesSchema = new mongoose.Schema({
  sectors: [String],
  ticketSizeMin: Number,
  ticketSizeMax: Number,
  geography: [String]
}, { _id: false });

const ProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },
  bio: { type: String, default: "" },
  startupHistory: [StartupHistorySchema],
  investmentHistory: [InvestmentHistorySchema],
  preferences: PreferencesSchema
}, { timestamps: true });

export default mongoose.model("Profile", ProfileSchema);
