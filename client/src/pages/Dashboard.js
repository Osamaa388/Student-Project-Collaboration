import React, { useEffect, useMemo, useState } from 'react';
import api from '../api/axiosConfig';
import Loader from '../components/common/Loader';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await api.get('/projects');
        setProjects(response.data);
      } catch (err) {
        setError('Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const totals = useMemo(() => {
    const active = projects.length;
    let pending = 0;
    let completed = 0;
    let totalTasks = 0;

    projects.forEach((project) => {
      totalTasks += project.tasks?.length || 0;
      project.tasks?.forEach((task) => {
        if (task.status === 'Done') completed += 1;
        else pending += 1;
      });
    });

    return { active, pending, completed, totalTasks };
  }, [projects]);

  const chartData = {
    labels: ['Pending', 'Completed'],
    datasets: [
      {
        data: [totals.pending, totals.completed],
        backgroundColor: ['#4F46E5', '#22C55E'],
        hoverOffset: 8
      }
    ]
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-slate-950">
      {/* AI Banner Hero Section */}
      <div className="relative overflow-hidden bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1600&q=80')" }}>
        <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-6">
              Welcome to Student Project Collaboration
            </h1>
            <p className="text-xl md:text-2xl text-white/80 mb-8 max-w-3xl mx-auto">
              AI-Powered Student Project Collaboration Tool
            </p>
            <div className="flex justify-center">
              <div className="bg-white/10 backdrop-blur-lg rounded-full px-6 py-3 border border-white/20">
                <span className="text-white/90 font-medium">Live insights • Real-time collaboration</span>
              </div>
            </div>
          </div>
        </div>
        {/* Animated background elements */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          <div className="lg:col-span-2">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl">
              <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                <div>
                  <h2 className="text-3xl font-bold text-white mb-2">Dashboard Overview</h2>
                  <p className="text-white/70">Track your team's progress and stay ahead of deadlines.</p>
                </div>
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-4 py-2 rounded-full text-white font-medium">
                  Live insights
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                <div className="bg-blue-500/20 rounded-xl p-6 border border-blue-400/30">
                  <p className="text-blue-300 mb-2 font-medium">Active Projects</p>
                  <h3 className="text-3xl font-bold text-white">{totals.active}</h3>
                </div>
                <div className="bg-green-500/20 rounded-xl p-6 border border-green-400/30">
                  <p className="text-green-300 mb-2 font-medium">Pending Tasks</p>
                  <h3 className="text-3xl font-bold text-white">{totals.pending}</h3>
                </div>
                <div className="bg-purple-500/20 rounded-xl p-6 border border-purple-400/30">
                  <p className="text-purple-300 mb-2 font-medium">Completed Tasks</p>
                  <h3 className="text-3xl font-bold text-white">{totals.completed}</h3>
                </div>
              </div>
            </div>
          </div>

          {/* Chart Card */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl text-center">
            <h5 className="text-xl font-bold text-white mb-6">Task Completion</h5>
            <div className="flex justify-center">
              <div className="w-48 h-48">
                <Doughnut data={chartData} />
              </div>
            </div>
            <p className="text-white/70 mt-6">Total tasks tracked: {totals.totalTasks}</p>
          </div>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project) => {
            const completedTasks = project.tasks?.filter((task) => task.status === 'Done').length || 0;
            const progress = project.tasks?.length ? Math.round((completedTasks / project.tasks.length) * 100) : 0;

            return (
              <div key={project._id} className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 shadow-2xl hover:bg-white/15 transition-all duration-300 transform hover:scale-105">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h5 className="text-xl font-bold text-white mb-1">{project.title}</h5>
                    <p className="text-white/60 text-sm">Deadline: {new Date(project.deadline).toDateString()}</p>
                  </div>
                  <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-3 py-1 rounded-full text-white text-sm font-medium">
                    {project.members.length} members
                  </div>
                </div>
                <p className="text-white/80 mb-4">{project.description || 'No description yet.'}</p>
                <div className="w-full bg-white/20 rounded-full h-3 mb-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-white/60 text-sm">
                  <span>{progress}% complete</span>
                  <span>{project.tasks?.length || 0} tasks</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
