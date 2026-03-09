const express = require("express");
const Course = require("../models/Course");

const router = express.Router();

// Add course
router.post("/", async (req, res) => {
  try {
    const { courseName, courseCode } = req.body;

    if (!courseName || !courseCode) {
      return res
        .status(400)
        .json({ message: "Course name and course code are required" });
    }

    const newCourse = new Course({
      courseName,
      courseCode,
    });

    await newCourse.save();
    res.status(201).json(newCourse);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message || "Error adding course" });
  }
});

// Get all courses
router.get("/", async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching courses" });
  }
});

// Update course
router.put("/:id", async (req, res) => {
  try {
    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updatedCourse);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error updating course" });
  }
});

// Delete course
router.delete("/:id", async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: "Course deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error deleting course" });
  }
});

module.exports = router;