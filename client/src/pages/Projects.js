import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';
import Loader from '../components/common/Loader';
import AlertMessage from '../components/common/AlertMessage';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', deadline: '', startDate: '', totalBudget: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/projects');
      setProjects(response.data);
    } catch (err) {
      setError('Unable to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const submitProject = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await api.post('/projects', form);
      setProjects([response.data, ...projects]);
      setForm({ title: '', description: '', deadline: '', startDate: '', totalBudget: 0 });
      setSuccess('Project created successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create project.');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Projects</h1>
          <p className="text-gray-400">Manage and collaborate on your projects</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Projects Grid */}
          <div className="lg:col-span-2">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Your Projects</h2>
              <button
                onClick={loadProjects}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition disabled:opacity-50"
              >
                Refresh
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="text-center py-12 bg-white/5 border border-white/10 rounded-xl">
                <p className="text-gray-400">No projects yet. Create your first one!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((project) => {
                  const completedTasks = project.tasks?.filter((task) => task.status === 'Done').length || 0;
                  const progress = project.tasks?.length ? Math.round((completedTasks / project.tasks.length) * 100) : 0;

                  return (
                    <Link
                      key={project._id}
                      to={`/projects/${project._id}`}
                      className="no-underline"
                    >
                      <div className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-6 hover:bg-white/15 hover:border-white/30 transition cursor-pointer group">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition">{project.title}</h3>
                          <span className="bg-blue-500/20 text-blue-300 text-xs px-2 py-1 rounded">{project.tasks?.length || 0} tasks</span>
                        </div>
                        <p className="text-gray-400 text-sm mb-4">{project.description || 'No description yet.'}</p>
                        
                        <div className="space-y-3 mb-4">
                          <div>
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-xs text-gray-400">Progress</span>
                              <span className="text-xs font-bold text-white">{progress}%</span>
                            </div>
                            <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                              <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full" style={{ width: `${progress}%` }}></div>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 text-xs text-gray-400">
                            <div>
                              <p className="text-gray-500 mb-1">Start</p>
                              <p className="text-white">{new Date(project.startDate || new Date()).toLocaleDateString()}</p>
                            </div>
                            <div>
                              <p className="text-gray-500 mb-1">Deadline</p>
                              <p className="text-white">{new Date(project.deadline).toLocaleDateString()}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-3 border-t border-white/10">
                          <div className="flex -space-x-2">
                            {(project.members || []).slice(0, 3).map((member, index) => (
                              <div
                                key={member._id || `${project._id}-${index}`}
                                className="w-6 h-6 rounded-full bg-blue-500 border border-slate-900 flex items-center justify-center text-xs text-white font-bold"
                                title={member.name}
                              >
                                {member.name ? member.name.charAt(0).toUpperCase() : 'U'}
                              </div>
                            ))}
                            {(project.members?.length || 0) > 3 && (
                              <div className="w-6 h-6 rounded-full bg-gray-600 border border-slate-900 flex items-center justify-center text-xs text-white font-bold">
                                +{project.members.length - 3}
                              </div>
                            )}
                          </div>
                          <span className="text-xs text-gray-400">{project.members?.length || 0} members</span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Create Project Form */}
          <div className="bg-white/10 backdrop-blur border border-white/20 rounded-xl p-6 h-fit">
            <h3 className="text-xl font-bold text-white mb-6">Create New Project</h3>
            {(error || success) && <AlertMessage variant={success ? 'success' : 'danger'} message={error || success} />}
            
            <form onSubmit={submitProject} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Project Title</label>
                <input
                  type="text"
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:bg-white/10 focus:outline-none focus:border-white/40"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Enter project name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Description</label>
                <textarea
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:bg-white/10 focus:outline-none focus:border-white/40"
                  rows="3"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Project description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Start Date</label>
                <input
                  type="date"
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:bg-white/10 focus:outline-none focus:border-white/40"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Deadline</label>
                <input
                  type="date"
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm focus:bg-white/10 focus:outline-none focus:border-white/40"
                  value={form.deadline}
                  onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Total Budget ($)</label>
                <input
                  type="number"
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:bg-white/10 focus:outline-none focus:border-white/40"
                  value={form.totalBudget || ''}
                  onChange={(e) => setForm({ ...form, totalBudget: parseFloat(e.target.value) || 0 })}
                  placeholder="0"
                  min="0"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium py-2 rounded-lg transition"
              >
                Create Project
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Projects;
