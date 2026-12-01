const router = require("express").Router();
const Attendance = require("../models/Attendance");
const { protect, allow } = require("../middleware/auth");
router.use(protect);
router.get("/", async (req, res) => {
  const filter =
    req.user.role === "EMPLOYEE" && req.user.employee
      ? { employee: req.user.employee._id }
      : {};
  res.json(
    await Attendance.find(filter)
      .populate("employee")
      .sort({ date: -1 })
      .limit(300),
  );
});
router.post("/", allow("ADMIN", "HR"), async (req, res) => {
  try {
    const row = await Attendance.findOneAndUpdate(
      { employee: req.body.employee, date: req.body.date },
      {
        $set: {
          checkIn: req.body.checkIn || "",
          checkOut: req.body.checkOut || "",
          status: req.body.status || "Present",
        },
      },
      { new: true, upsert: true, runValidators: true },
    ).populate("employee");
    res.status(201).json(row);
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
module.exports = router;
