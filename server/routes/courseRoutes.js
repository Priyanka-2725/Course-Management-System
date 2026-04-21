const express = require("express");
const Course = require("../models/Course");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch courses." });
  }
});

router.post("/", async (req, res) => {
  try {
    const payload = {
      ...req.body,
      tags: Array.isArray(req.body.tags) ? req.body.tags : [],
      lessons: Array.isArray(req.body.lessons) ? req.body.lessons : []
    };

    const course = await Course.create(payload);
    res.status(201).json(course);
  } catch (error) {
    res.status(400).json({ message: "Failed to create course.", details: error.message });
  }
});

module.exports = router;
