const router = require("express").Router();
const Payroll = require("../models/Payroll");
const { protect, allow } = require("../middleware/auth");
router.use(protect);
router.get("/", async (req, res) => {
  const filter =
    req.user.role === "EMPLOYEE" && req.user.employee
      ? { employee: req.user.employee._id }
      : {};
  res.json(await Payroll.find(filter).populate("employee").sort({ month: -1 }));
});
router.post("/", allow("ADMIN", "HR"), async (req, res) => {
  try {
    const basic = Number(req.body.basic || 0),
      allowances = Number(req.body.allowances || 0),
      deductions = Number(req.body.deductions || 0);
    const netSalary = basic + allowances - deductions;
    if (netSalary < 0)
      return res
        .status(400)
        .json({ message: "Deductions cannot exceed earnings" });
    const row = await Payroll.findOneAndUpdate(
      { employee: req.body.employee, month: req.body.month },
      {
        $set: {
          employee: req.body.employee,
          month: req.body.month,
          basic,
          allowances,
          deductions,
          netSalary,
          status: req.body.status || "Pending",
        },
      },
      { new: true, upsert: true, runValidators: true },
    ).populate("employee");
    res.status(201).json(row);
  } catch (e) {
    res
      .status(400)
      .json({
        message:
          e.code === 11000
            ? "Payroll already exists for this employee and month"
            : e.message,
      });
  }
});
router.patch("/:id/status", allow("ADMIN", "HR"), async (req, res) => {
  if (!["Pending", "Paid"].includes(req.body.status))
    return res.status(400).json({ message: "Invalid status" });
  const row = await Payroll.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true },
  ).populate("employee");
  if (!row) return res.status(404).json({ message: "Payroll not found" });
  res.json(row);
});
module.exports = router;
