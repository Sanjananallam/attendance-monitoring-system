const express = require("express");
const Student = require("../models/Student");

const router = express.Router();

// Add student
router.post("/", async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error adding student" });
  }
});

// Get all students
router.get("/", async (req, res) => {
  try {
    const students = await Student.find().populate({
      path: "classId",
      populate: {
        path: "courseId",
      },
    });

    res.json(students);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching students" });
  }
});

// Get students by class
router.get("/class/:classId", async (req, res) => {
  try {
    const students = await Student.find({
      classId: req.params.classId,
    }).populate({
      path: "classId",
      populate: {
        path: "courseId",
      },
    });

    res.json(students);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching students by class" });
  }
});

// Update student
router.put("/:id", async (req, res) => {
  try {
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate({
      path: "classId",
      populate: {
        path: "courseId",
      },
    });

    res.json(updatedStudent);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error updating student" });
  }
});

// Delete student
router.delete("/:id", async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error deleting student" });
  }
});

module.exports = router;