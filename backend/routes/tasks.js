const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Task = require("../models/Task");

router.get("/", auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

router.post("/", auth, async (req, res) => {
  try {
    const { title, description, status, dueDate } = req.body;
    const task = new Task({
      user: req.user._id,
      title,
      description,
      status,
      dueDate: dueDate || null,
    });
    await task.save();

    const io = req.app.get("io");
    if (io) {
      io.emit("task:created", { action: "created", title: task.title, task });
    }

    return res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// PUT /api/tasks/:id -> update
router.put("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.user.toString() !== req.user._id.toString())
      return res.status(401).json({ message: "Not authorized" });

    const { title, description, status, dueDate } = req.body;
    task.title = title ?? task.title;
    task.description = description ?? task.description;
    task.status = status ?? task.status;
    task.dueDate = dueDate ?? task.dueDate;
    await task.save();

    const io = req.app.get("io");
    if (io) {
      io.emit("task:updated", { action: "updated", title: task.title, task });
    }

    res.json(task);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});


router.delete("/:id", auth, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });
    if (task.user.toString() !== req.user._id.toString())
      return res.status(401).json({ message: "Not authorized" });

    await task.deleteOne();

    const io = req.app.get("io");
    if (io)
      io.emit("task:deleted", {
        action: "deleted",
        title: task.title,
        taskId: task._id,
      });

    res.json({ message: "Task removed" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;
