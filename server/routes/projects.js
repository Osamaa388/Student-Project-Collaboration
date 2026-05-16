const express = require('express');
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

const toIdString = (value) => (value && value._id ? value._id.toString() : value?.toString());
const isProjectMember = (project, userId) =>
  project.members.some((member) => toIdString(member) === userId.toString());

router.use(protect);

router.get('/analytics', async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id }).populate('tasks');
    let totalTasks = 0;
    let completedTasks = 0;
    let totalEstimatedCost = 0;
    let totalActualCost = 0;
    let totalBudget = 0;
    let overdueProjects = 0;
    const now = new Date();

    projects.forEach(project => {
      const tasks = project.tasks || [];
      totalTasks += tasks.length;
      completedTasks += tasks.filter(t => t.status === 'Done').length;
      totalEstimatedCost += tasks.reduce((sum, t) => sum + (t.estimatedCost || 0), 0);
      totalActualCost += tasks.reduce((sum, t) => sum + (t.actualCost || 0), 0);
      totalBudget += project.totalBudget || 0;

      const progress = tasks.length > 0 ? (tasks.filter(t => t.status === 'Done').length / tasks.length) * 100 : 0;
      if (now > new Date(project.deadline) && progress < 100) {
        overdueProjects++;
      }
    });

    const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    res.json({
      totalProjects: projects.length,
      totalTasks,
      completedTasks,
      progress: Math.round(progress),
      totalEstimatedCost,
      totalActualCost,
      totalBudget,
      overdueProjects
    });
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch analytics' });
  }
});

router.get('/', async (req, res) => {
  try {
    const projects = await Project.find({ members: req.user._id })
      .populate('owner', 'name email')
      .populate('members', 'name email')
      .populate({ path: 'tasks', populate: { path: 'assignedTo', select: 'name email' } });
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch projects' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members', 'name email')
      .populate({ path: 'tasks', populate: { path: 'assignedTo', select: 'name email' } });

    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch project' });
  }
});

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('deadline').isISO8601().withMessage('Valid deadline date is required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(422).json({ errors: errors.array() });
    }

    try {
      const project = await Project.create({
        title: req.body.title,
        description: req.body.description || '',
        startDate: req.body.startDate || new Date(),
        deadline: req.body.deadline,
        totalBudget: req.body.totalBudget || 0,
        owner: req.user._id,
        members: [req.user._id]
      });
      res.status(201).json(project);
    } catch (error) {
      res.status(500).json({ message: 'Unable to create project' });
    }
  }
);

router.put('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (toIdString(project.owner) !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project owner can update details' });
    }

    project.title = req.body.title || project.title;
    project.description = req.body.description || project.description;
    project.startDate = req.body.startDate || project.startDate;
    project.deadline = req.body.deadline || project.deadline;
    project.totalBudget = req.body.totalBudget !== undefined ? req.body.totalBudget : project.totalBudget;
    await project.save();

    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Unable to update project' });
  }
});

router.get('/:id/analytics', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('tasks');
    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const tasks = project.tasks || [];
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Done').length;
    const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    const totalEstimatedCost = tasks.reduce((sum, t) => sum + (t.estimatedCost || 0), 0);
    const totalActualCost = tasks.reduce((sum, t) => sum + (t.actualCost || 0), 0);

    const now = new Date();
    const deadline = new Date(project.deadline);
    const daysRemaining = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));

    let deadlineStatus = 'On Time';
    if (now > deadline && progress < 100) {
      deadlineStatus = 'Overdue';
    } else if (progress === 100 && now <= deadline) {
      deadlineStatus = 'Completed On Time';
    } else if (daysRemaining <= 7 && progress < 100) {
      deadlineStatus = 'Near Deadline';
    }

    const overBudget = totalActualCost > project.totalBudget;

    res.json({
      totalTasks,
      completedTasks,
      progress: Math.round(progress),
      totalEstimatedCost,
      totalActualCost,
      budget: project.totalBudget,
      overBudget,
      daysRemaining,
      deadlineStatus
    });
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch analytics' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (toIdString(project.owner) !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project owner can delete project' });
    }

    await project.deleteOne();
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Unable to delete project' });
  }
});

router.post('/:id/invite', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project || !isProjectMember(project, req.user._id)) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (toIdString(project.owner) !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only project owner can invite members' });
    }

    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (project.members.some((member) => member.toString() === user._id.toString())) {
      return res.status(400).json({ message: 'User is already a member of this project' });
    }

    project.members.push(user._id);
    await project.save();

    res.json({ message: 'Member invited', member: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ message: 'Unable to invite member' });
  }
});

module.exports = router;
