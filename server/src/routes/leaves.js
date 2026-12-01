const router = require("express").Router();
const Leave = require("../models/Leave");
const { protect, allow } = require("../middleware/auth");
router.use(protect);
router.get("/", async (req, res) => {
  const filter =
    req.user.role === "EMPLOYEE" && req.user.employee
      ? { employee: req.user.employee._id }
      : {};
  res.json(
    await Leave.find(filter).populate("employee").sort({ createdAt: -1 }),
  );
});
router.post("/", async (req, res) => {
  try {
    const employeeId =
      req.user.role === "EMPLOYEE" ? req.user.employee?._id : req.body.employee;
    if (!employeeId)
      return res.status(400).json({ message: "Select an employee" });
    if (new Date(req.body.toDate) < new Date(req.body.fromDate))
      return res
        .status(400)
        .json({ message: "End date must be after start date" });
    res
      .status(201)
      .json(
        await Leave.create({
          employee: employeeId,
          leaveType: req.body.leaveType,
          fromDate: req.body.fromDate,
          toDate: req.body.toDate,
          reason: req.body.reason,
        }),
      );
  } catch (e) {
    res.status(400).json({ message: e.message });
  }
});
router.patch("/:id/status", allow("ADMIN", "HR"), async (req, res) => {
  if (!["Approved", "Rejected"].includes(req.body.status))
    return res.status(400).json({ message: "Invalid status" });
  const leave = await Leave.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status, reviewedBy: req.user._id },
    { new: true },
  ).populate("employee");
  if (!leave)
    return res.status(404).json({ message: "Leave request not found" });
  res.json(leave);
});
module.exports = router;
