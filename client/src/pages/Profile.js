import React, { useEffect, useState } from 'react';
import api from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import AlertMessage from '../components/common/AlertMessage';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({ name: '', email: '' });
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await api.get('/users/me');
        setProfile({ name: response.data.user.name, email: response.data.user.email });
        setAssignedTasks(response.data.assignedTasks);
      } catch (err) {
        setError('Unable to load profile.');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const response = await api.put('/users/me', { name: profile.name, email: profile.email });
      updateUser(response.data);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save profile.');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="py-3">
      <div className="row gy-4">
        <div className="col-lg-5">
          <div className="glass-card p-4">
            <h2 className="page-title">Your profile</h2>
            <p className="text-muted">Keep your profile up to date and view your assigned work.</p>
            <AlertMessage message={error || success} variant={success ? 'success' : 'danger'} />
            <form onSubmit={handleSave} className="form-transparent p-3">
              <div className="mb-3">
                <label className="form-label">Name</label>
                <input
                  type="text"
                  className="form-control"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" value={profile.email} disabled />
              </div>
              <button type="submit" className="btn btn-secondary w-100">
                Save changes
              </button>
            </form>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="glass-card p-4">
            <h4 className="mb-3">Assigned tasks</h4>
            {assignedTasks.length === 0 ? (
              <p className="text-muted">No tasks assigned yet. Check your projects for updates.</p>
            ) : (
              <div className="list-group">
                {assignedTasks.map((task) => (
                  <div key={task._id} className="list-group-item rounded-4 mb-3">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <h6 className="mb-1">{task.title}</h6>
                        <p className="mb-1 text-muted">{task.project?.title || 'Project task'}</p>
                      </div>
                      <span className={`status-pill ${task.status === 'Done' ? 'status-done' : task.status === 'In Progress' ? 'status-in-progress' : 'status-to-do'}`}>
                        {task.status}
                      </span>
                    </div>
                    <small className="text-muted">Due {new Date(task.dueDate).toLocaleDateString()}</small>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
