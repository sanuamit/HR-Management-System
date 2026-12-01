const mongoose = require("mongoose");
const schema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    date: { type: String, required: true },
    checkIn: { type: String, default: "" },
    checkOut: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Present", "Absent", "Late", "Half Day"],
      default: "Present",
    },
  },
  { timestamps: true },
);
schema.index({ employee: 1, date: 1 }, { unique: true });
module.exports = mongoose.model("Attendance", schema);
