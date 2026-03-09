const express = require("express");
const ClassModel = require("../models/Class");

const router = express.Router();


// Add class
router.post("/", async (req, res) => {
  try {
    const { className, section, courseId } = req.body;

    if (!className || !section || !courseId) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingClass = await ClassModel.findOne({
      className,
      section,
      courseId,
    });

    if (existingClass) {
      return res.status(400).json({
        message: "This class already exists for the selected course",
      });
    }

    const newClass = new ClassModel({
      className,
      section,
      courseId,
    });

    await newClass.save();

    res.status(201).json(newClass);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error adding class" });
  }
});


// Get all classes
router.get("/", async (req, res) => {
  try {
    const classes = await ClassModel.find().populate("courseId");
    res.json(classes);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching classes" });
  }
});


// Update class
router.put("/:id", async (req, res) => {
  try {
    const updatedClass = await ClassModel.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate("courseId");

    res.json(updatedClass);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error updating class" });
  }
});


// Delete class
router.delete("/:id", async (req, res) => {
  try {
    await ClassModel.findByIdAndDelete(req.params.id);
    res.json({ message: "Class deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error deleting class" });
  }
});

module.exports = router;