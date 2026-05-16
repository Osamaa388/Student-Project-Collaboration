import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axiosConfig';
import Loader from '../components/common/Loader';
import AlertMessage from '../components/common/AlertMessage';
import { io } from 'socket.io-client';

const statusMap = ['To Do', 'In Progress', 'Done'];

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const apiHost = process.env.REACT_APP_API_URL?.replace('/api', '') || `${window.location.protocol}//${window.location.hostname}:5000`;
    const socket = io(apiHost);
    socket.emit('joinProject', id);

    socket.on('taskUpdated', ({ task }) => {
      setProject((prev) => ({
        ...prev,
        tasks: prev.tasks.map((existing) => (existing._id === task._id ? task : existing))
      }));
    });

    socket.on('commentAdded', ({ comment, projectId }) => {
      if (selectedTask && selectedTask._id === comment.task) {
        setSelectedTask((prev) => ({ ...prev, comments: [...(prev.comments || []), comment] }));
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [id, selectedTask]);

  const loadProject = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get(`/projects/${id}`);
      setProject(response.data);
    } catch (err) {
      setError('Unable to load project details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  const board = useMemo(() => {
    if (!project) return {};
    const tasks = project.tasks || [];
    return statusMap.reduce((acc, status) => {
      acc[status] = tasks.filter((task) => task.status === status);
      return acc;
    }, {});
  }, [project]);

  const analytics = useMemo(() => {
    if (!project) return {};
    const tasks = project.tasks || [];
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'Done').length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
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

    const overBudget = totalActualCost > (project.totalBudget || 0);

    return {
      totalTasks,
      completedTasks,
      progress,
      totalEstimatedCost,
      totalActualCost,
      budget: project.totalBudget || 0,
      overBudget,
      daysRemaining,
      deadlineStatus
    };
  }, [project]);

  const chooseTask = async (task) => {
    setSelectedTask(task);
    if (!task.comments) {
      const response = await api.get(`/comments/${task._id}`);
      setSelectedTask({ ...task, comments: response.data });
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    try {
      const response = await api.post('/comments', { task: selectedTask._id, text: commentText });
      setSelectedTask((prev) => ({ ...prev, comments: [...(prev.comments || []), response.data] }));
      setCommentText('');
      setSuccess('Comment added.');
    } catch (err) {
      setError('Unable to post comment.');
    }
  };

  const updateTaskStatus = async (task, newStatus) => {
    try {
      await api.put(`/tasks/${task._id}`, { status: newStatus });
      setProject((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t._id === task._id ? { ...t, status: newStatus } : t))
      }));
      setSuccess('Task status updated.');
    } catch (err) {
      setError('Unable to update task status.');
    }
  };

  const [taskForm, setTaskForm] = useState({ title: '', description: '', dueDate: '', estimatedCost: 0, actualCost: 0 });

  const handleTaskFormChange = (e) => {
    const { name, value } = e.target;
    setTaskForm((prev) => ({ ...prev, [name]: name.includes('Cost') ? parseFloat(value) || 0 : value }));
  };

  const addTask = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await api.post('/tasks', { project: id, ...taskForm });
      setTaskForm({ title: '', description: '', dueDate: '' });
      setSuccess('Task added successfully.');
      await loadProject();
      setSelectedTask(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create task.');
    }
  };

  const inviteMember = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post(`/projects/${id}/invite`, { email: inviteEmail });
      setInviteEmail('');
      setSuccess('Member invited successfully.');
      await loadProject();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to invite member.');
    }
  };

  if (loading) return <Loader />;
  if (!project) return <div className="text-center py-20 text-gray-400">Project not found.</div>;

  const tasks = project.tasks || [];
  const members = project.members || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">{project.title}</h1>
          <p className="text-gray-400">{project.description || 'No project description available.'}</p>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-5 hover:bg-white/15 transition">
            <p className="text-sm text-gray-400 mb-2">Progress</p>
            <p className="text-3xl font-bold text-white">{analytics.progress}%</p>
            <div className="w-full bg-gray-700 h-2 rounded-full mt-3 overflow-hidden">
              <div className="bg-blue-500 h-full rounded-full" style={{ width: `${analytics.progress}%` }}></div>
            </div>
          </div>
          <div className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-5 hover:bg-white/15 transition">
            <p className="text-sm text-gray-400 mb-2">Tasks</p>
            <p className="text-3xl font-bold text-white">{analytics.completedTasks}/{analytics.totalTasks}</p>
            <p className="text-xs text-gray-400 mt-2">Completed</p>
          </div>
          <div className={`bg-white/10 backdrop-blur border rounded-xl p-5 hover:bg-white/15 transition ${analytics.overBudget ? 'border-red-500/50' : 'border-white/20'}`}>
            <p className="text-sm text-gray-400 mb-2">Budget</p>
            <p className={`text-3xl font-bold ${analytics.overBudget ? 'text-red-400' : 'text-white'}`}>${analytics.totalActualCost}/${analytics.budget}</p>
            {analytics.overBudget && <p className="text-xs text-red-400 mt-2">Over budget</p>}
          </div>
          <div className={`bg-white/10 backdrop-blur border rounded-xl p-5 hover:bg-white/15 transition ${analytics.deadlineStatus === 'Overdue' ? 'border-red-500/50' : 'border-white/20'}`}>
            <p className="text-sm text-gray-400 mb-2">Deadline</p>
            <p className="text-lg font-bold text-white">{analytics.daysRemaining} days</p>
            <p className={`text-xs mt-2 ${analytics.deadlineStatus === 'Overdue' ? 'text-red-400' : 'text-gray-400'}`}>{analytics.deadlineStatus}</p>
          </div>
          <div className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-5 hover:bg-white/15 transition">
            <p className="text-sm text-gray-400 mb-2">Team</p>
            <p className="text-3xl font-bold text-white">{members.length}</p>
            <p className="text-xs text-gray-400 mt-2">Members</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Task Board */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold text-white mb-4">Task Board</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {statusMap.map((status) => (
                <div key={status} className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-4">
                  <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${status === 'Done' ? 'bg-green-500' : status === 'In Progress' ? 'bg-yellow-500' : 'bg-gray-500'}`}></span>
                    {status}
                  </h3>
                  <div className="space-y-3">
                    {board[status].length === 0 ? (
                      <p className="text-sm text-gray-400">No tasks</p>
                    ) : (
                      board[status].map((task) => (
                        <div
                          key={task._id}
                          onClick={() => chooseTask(task)}
                          className="bg-white/10 border border-white/20 rounded-lg p-4 cursor-pointer hover:bg-white/20 hover:border-white/30 transition group"
                        >
                          <h4 className="font-semibold text-white text-sm mb-2">{task.title}</h4>
                          <p className="text-xs text-gray-400 mb-3 line-clamp-2">{task.description || 'No description'}</p>
                          <div className="flex justify-between items-center mb-3">
                            <span className="text-xs text-gray-400">Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                            <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded">${task.actualCost || 0}</span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateTaskStatus(task, statusMap[(statusMap.indexOf(status) + 1) % statusMap.length]);
                            }}
                            className="w-full text-xs bg-blue-600 hover:bg-blue-700 text-white py-2 rounded transition opacity-0 group-hover:opacity-100"
                          >
                            Advance →
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Task Details */}
            {selectedTask && (
              <div className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4">{selectedTask.title}</h3>
                <div className="space-y-3 mb-5">
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Description</p>
                    <p className="text-sm text-gray-200">{selectedTask.description || 'No description'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Assigned to</p>
                    <p className="text-sm text-gray-200">{selectedTask.assignedTo?.name || 'Unassigned'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1">Due Date</p>
                    <p className="text-sm text-gray-200">{new Date(selectedTask.dueDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <hr className="border-white/10 my-4" />
                <h4 className="text-sm font-semibold text-white mb-3">Comments</h4>
                <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                  {(selectedTask.comments || []).length === 0 ? (
                    <p className="text-xs text-gray-400">No comments yet</p>
                  ) : (
                    selectedTask.comments.map((comment) => (
                      <div key={comment._id} className="bg-white/5 rounded-lg p-3 border border-white/10">
                        <p className="text-xs font-semibold text-white">{comment.user.name}</p>
                        <p className="text-xs text-gray-300 mt-1">{comment.text}</p>
                        <p className="text-xs text-gray-500 mt-1">{new Date(comment.createdAt).toLocaleString()}</p>
                      </div>
                    ))
                  )}
                </div>
                <form onSubmit={addComment} className="space-y-2">
                  <textarea
                    className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:bg-white/10 focus:outline-none"
                    rows="2"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    required
                  />
                  <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm py-2 rounded transition">
                    Post
                  </button>
                </form>
              </div>
            )}

            {/* Create Task */}
            <div className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-5">
              <h3 className="text-lg font-bold text-white mb-4">New Task</h3>
              <form onSubmit={addTask} className="space-y-3">
                <input
                  type="text"
                  name="title"
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:bg-white/10 focus:outline-none"
                  value={taskForm.title}
                  onChange={handleTaskFormChange}
                  placeholder="Task title"
                  required
                />
                <textarea
                  name="description"
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:bg-white/10 focus:outline-none"
                  rows="2"
                  value={taskForm.description}
                  onChange={handleTaskFormChange}
                  placeholder="Description"
                />
                <input
                  type="date"
                  name="dueDate"
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:bg-white/10 focus:outline-none"
                  value={taskForm.dueDate}
                  onChange={handleTaskFormChange}
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    name="estimatedCost"
                    className="bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:bg-white/10 focus:outline-none"
                    value={taskForm.estimatedCost || ''}
                    onChange={handleTaskFormChange}
                    placeholder="Est. cost"
                    min="0"
                  />
                  <input
                    type="number"
                    name="actualCost"
                    className="bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:bg-white/10 focus:outline-none"
                    value={taskForm.actualCost || ''}
                    onChange={handleTaskFormChange}
                    placeholder="Actual cost"
                    min="0"
                  />
                </div>
                <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white text-sm py-2 rounded transition">
                  Add Task
                </button>
              </form>
            </div>

            {/* Invite Member */}
            <div className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-5">
              <h3 className="text-lg font-bold text-white mb-4">Invite Member</h3>
              <form onSubmit={inviteMember} className="space-y-2">
                <input
                  type="email"
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:bg-white/10 focus:outline-none"
                  placeholder="Email address"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  required
                />
                <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm py-2 rounded transition">
                  Send Invite
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
      {(error || success) && <AlertMessage message={error || success} variant={success ? 'success' : 'danger'} />}
    </div>
  );
};

export default ProjectDetail;
