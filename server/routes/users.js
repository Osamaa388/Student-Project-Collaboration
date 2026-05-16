const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.get('/me', async (req, res) => {
  try {
    const assignedTasks = await Task.find({ assignedTo: req.user._id }).populate('project', 'title');
    res.json({ user: req.user, assignedTasks });
  } catch (error) {
    res.status(500).json({ message: 'Unable to load profile data' });
  }
});

router.put('/me', [body('name').trim().notEmpty().withMessage('Name is required')], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ errors: errors.array() });
  }

  try {
    const user = await User.findById(req.user._id);
    user.name = req.body.name || user.name;
    if (req.body.email) {
      user.email = req.body.email;
    }
    await user.save();
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    res.status(500).json({ message: 'Unable to update profile' });
  }
});

module.exports = router;
