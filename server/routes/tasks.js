const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('project').notEmpty().withMessage('Project is required'),
    body('dueDate').isISO8601().withMessage('Valid due date is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    try {
      const project = await Project.findById(req.body.project);
      if (!project || !project.members.some((member) => member.toString() === req.user._id.toString())) {
        return res.status(404).json({ message: 'Project not found or access denied' });
      }

      const task = await Task.create({
        title: req.body.title,
        description: req.body.description || '',
        project: req.body.project,
        assignedTo: req.body.assignedTo || null,
        dueDate: req.body.dueDate,
        status: req.body.status || 'To Do',
        estimatedCost: req.body.estimatedCost || 0,
        actualCost: req.body.actualCost || 0
      });

      project.tasks.push(task._id);
      await project.save();

      const populatedTask = await Task.findById(task._id).populate('assignedTo', 'name email');
      res.status(201).json(populatedTask);
    } catch (error) {
      res.status(500).json({ message: 'Unable to create task' });
    }
  }
);

router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task || !task.project.members.some((member) => member.toString() === req.user._id.toString())) {
      return res.status(404).json({ message: 'Task not found or access denied' });
    }

    task.title = req.body.title || task.title;
    task.description = req.body.description || task.description;
    task.status = req.body.status || task.status;
    task.dueDate = req.body.dueDate || task.dueDate;
    task.estimatedCost = req.body.estimatedCost !== undefined ? req.body.estimatedCost : task.estimatedCost;
    task.actualCost = req.body.actualCost !== undefined ? req.body.actualCost : task.actualCost;
    if (req.body.assignedTo) {
      task.assignedTo = req.body.assignedTo;
    }

    await task.save();
    const updated = await Task.findById(task._id).populate('assignedTo', 'name email');

    const io = req.app.get('io');
    if (io) {
      io.to(task.project._id.toString()).emit('taskUpdated', { task: updated, projectId: task.project._id });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Unable to update task' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate('project');
    if (!task || !task.project.members.some((member) => member.toString() === req.user._id.toString())) {
      return res.status(404).json({ message: 'Task not found or access denied' });
    }

    await Project.findByIdAndUpdate(task.project._id, { $pull: { tasks: task._id } });
    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Unable to delete task' });
  }
});

router.get('/project/:projectId', async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project || !project.members.some((member) => member.toString() === req.user._id.toString())) {
      return res.status(404).json({ message: 'Project not found or access denied' });
    }

    const tasks = await Task.find({ project: project._id }).populate('assignedTo', 'name email');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load tasks' });
  }
});

module.exports = router;
