import mongoose from "mongoose";

const volunteerSchema = new mongoose.Schema(
  {
    eventName: { type: String, required: true, trim: true },
    skills: [{ type: String, trim: true }],
    availability: { type: String, default: "Full Day" },
    profile: { type: String, default: "" },

    assignedRole: { type: String, default: "" },
    aiSuggestedRoles: [{ type: String }],

    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

volunteerSchema.index({ eventName: 1, user: 1 }, { unique: true });

export default mongoose.model("Volunteer", volunteerSchema);
