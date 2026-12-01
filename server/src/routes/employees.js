const router = require("express").Router();
const Employee = require("../models/Employee");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { protect, allow } = require("../middleware/auth");
router.use(protect);
router.get("/", async (req, res) => {
  const rows = await Employee.find()
    .populate("department")
    .sort({ createdAt: -1 });
  res.json(rows);
});
router.post("/", allow("ADMIN", "HR"), async (req, res) => {
  try {
    const {
      employeeId,
      name,
      email,
      phone,
      department,
      designation,
      joiningDate,
      password,
    } = req.body;
    const employee = await Employee.create({
      employeeId,
      name,
      email,
      phone,
      department: department || null,
      designation,
      joiningDate,
    });
    try {
      await User.create({
        name,
        email,
        password: await bcrypt.hash(password || "Welcome@123", 12),
        role: "EMPLOYEE",
        employee: employee._id,
      });
    } catch (e) {
      await Employee.findByIdAndDelete(employee._id);
      throw e;
    }
    res
      .status(201)
      .json(await Employee.findById(employee._id).populate("department"));
  } catch (error) {
    res
      .status(400)
      .json({
        message:
          error.code === 11000
            ? "Employee ID or email already exists"
            : error.message,
      });
  }
});
router.put("/:id", allow("ADMIN", "HR"), async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("department");
    if (!employee)
      return res.status(404).json({ message: "Employee not found" });
    await User.updateOne(
      { employee: employee._id },
      { name: employee.name, email: employee.email },
    );
    res.json(employee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});
router.delete("/:id", allow("ADMIN"), async (req, res) => {
  const employee = await Employee.findByIdAndDelete(req.params.id);
  if (!employee) return res.status(404).json({ message: "Employee not found" });
  await User.deleteOne({ employee: employee._id });
  res.json({ message: "Employee deleted" });
});
module.exports = router;
