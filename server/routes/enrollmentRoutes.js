const express = require("express");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const enrollments = await Enrollment.find().populate("course").sort({ updatedAt: -1 });
    res.json(enrollments);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch enrollments." });
  }
});

router.post("/", async (req, res) => {
  try {
    const { studentName, email, courseId } = req.body;
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    const enrollment = await Enrollment.create({
      studentName,
      email,
      course: course._id
    });

    await enrollment.populate("course");
    return res.status(201).json(enrollment);
  } catch (error) {
    const isDuplicate = error && error.code === 11000;
    return res.status(isDuplicate ? 409 : 400).json({
      message: isDuplicate ? "Student is already enrolled in this course." : "Failed to enroll student.",
      details: error.message
    });
  }
});

router.patch("/:id/progress", async (req, res) => {
  try {
    const { progress, completedLessons } = req.body;
    const enrollment = await Enrollment.findById(req.params.id).populate("course");

    if (!enrollment) {
      return res.status(404).json({ message: "Enrollment not found." });
    }

    const nextProgress = Number(progress);
    enrollment.progress = nextProgress;
    enrollment.completedLessons = Number(completedLessons) || 0;
    enrollment.lastAccessedAt = new Date();
    enrollment.status = nextProgress >= 100 ? "completed" : nextProgress > 0 ? "in-progress" : "enrolled";

    await enrollment.save();
    return res.json(enrollment);
  } catch (error) {
    return res.status(400).json({ message: "Failed to update progress.", details: error.message });
  }
});

router.get("/stats/overview", async (req, res) => {
  try {
    const [courseCount, enrollmentCount, completionCount, inProgressCount] = await Promise.all([
      Course.countDocuments(),
      Enrollment.countDocuments(),
      Enrollment.countDocuments({ status: "completed" }),
      Enrollment.countDocuments({ status: "in-progress" })
    ]);

    res.json({
      totalCourses: courseCount,
      totalEnrollments: enrollmentCount,
      completedEnrollments: completionCount,
      activeLearners: inProgressCount
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load overview statistics." });
  }
});

module.exports = router;
