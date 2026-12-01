const router = require("express").Router();
const Department = require("../models/Department");
const { protect, allow } = require("../middleware/auth");
router.use(protect);
router.get("/", async (req, res) =>
  res.json(await Department.find().sort({ name: 1 })),
);
router.post("/", allow("ADMIN", "HR"), async (req, res) => {
  try {
    res
      .status(201)
      .json(
        await Department.create({
          name: req.body.name,
          description: req.body.description,
        }),
      );
  } catch (e) {
    res
      .status(400)
      .json({
        message: e.code === 11000 ? "Department already exists" : e.message,
      });
  }
});
module.exports = router;
