const express = require("express");
const Attendance = require("../models/Attendance");

const router = express.Router();

// Save or update attendance
router.post("/", async (req, res) => {
  try {
    const attendanceData = req.body;

    if (!attendanceData || !attendanceData.length) {
      return res.status(400).json({ message: "No attendance data provided" });
    }

    const operations = attendanceData.map((record) => ({
      updateOne: {
        filter: {
          studentId: record.studentId,
          courseId: record.courseId,
          classId: record.classId,
          date: record.date,
        },
        update: {
          $set: {
            status: record.status,
          },
        },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(operations);

    res.status(201).json({ message: "Attendance saved successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error saving attendance" });
  }
});

// Get attendance by class and date
router.get("/:classId/:date", async (req, res) => {
  try {
    const { classId, date } = req.params;

    const attendance = await Attendance.find({
      classId: classId,
      date: date,
    })
      .populate("studentId", "name rollNumber")
      .populate("courseId", "courseName")
      .populate("classId", "className");

    res.json(attendance);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching attendance" });
  }
});

// Get all attendance records
router.get("/", async (req, res) => {
  try {
    const attendance = await Attendance.find()
      .populate("studentId")
      .populate("courseId")
      .populate("classId");

    res.json(attendance);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error fetching attendance" });
  }
});

module.exports = router;