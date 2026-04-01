import mongoose from "mongoose";

/**
 * Roles:
 * - admin: assign/update/remove volunteers, AI recommendations
 * - volunteer: register + view role
 */
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin","volunteer"], default: "volunteer" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
