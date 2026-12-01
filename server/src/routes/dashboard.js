const router = require("express").Router();
const Employee = require("../models/Employee");
const Attendance = require("../models/Attendance");
const Leave = require("../models/Leave");
const Payroll = require("../models/Payroll");
const { protect } = require("../middleware/auth");
router.get("/", protect, async (req, res) => {
  const [
    employees,
    activeEmployees,
    pendingLeaves,
    attendanceToday,
    payrollCount,
  ] = await Promise.all([
    Employee.countDocuments(),
    Employee.countDocuments({ status: "Active" }),
    Leave.countDocuments({ status: "Pending" }),
    Attendance.countDocuments({
      date: new Date().toISOString().slice(0, 10),
      status: "Present",
    }),
    Payroll.countDocuments(),
  ]);
  res.json({
    employees,
    activeEmployees,
    pendingLeaves,
    attendanceToday,
    payrollCount,
  });
});
module.exports = router;
