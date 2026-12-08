import mongoose from "mongoose";

const PollSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    hindiQuestion: { type: String, default: "", trim: true },
    options: [
      {
        id: { type: String, required: true },
        label: { type: String, required: true, trim: true },
        votes: { type: Number, default: 0 },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.Poll || mongoose.model("Poll", PollSchema);