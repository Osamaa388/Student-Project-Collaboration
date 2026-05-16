const express = require('express');
const { body, validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.post(
  '/',
  [body('task').notEmpty().withMessage('Task ID is required'), body('text').trim().notEmpty().withMessage('Comment text is required')],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    try {
      const task = await Task.findById(req.body.task).populate('project');
      if (!task || !task.project.members.some((member) => member.toString() === req.user._id.toString())) {
        return res.status(404).json({ message: 'Task not found or access denied' });
      }

      const comment = await Comment.create({
        task: req.body.task,
        user: req.user._id,
        text: req.body.text
      });

      task.comments.push(comment._id);
      await task.save();

      const populatedComment = await Comment.findById(comment._id).populate('user', 'name email');
      const io = req.app.get('io');
      if (io) {
        io.to(task.project._id.toString()).emit('commentAdded', { comment: populatedComment, projectId: task.project._id });
      }

      res.status(201).json(populatedComment);
    } catch (error) {
      res.status(500).json({ message: 'Unable to add comment' });
    }
  }
);

router.get('/:taskId', async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId).populate('project');
    if (!task || !task.project.members.some((member) => member.toString() === req.user._id.toString())) {
      return res.status(404).json({ message: 'Task not found or access denied' });
    }

    const comments = await Comment.find({ task: req.params.taskId }).populate('user', 'name email');
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load comments' });
  }
});

module.exports = router;
