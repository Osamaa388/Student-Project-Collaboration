import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/common/AlertMessage';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    }
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setErrors({});

    if (!validateForm()) return;

    try {
      setLoading(true);
      const response = await register(formData);
      navigate('/');
    } catch (err) {
      console.error('Register error:', err.response?.data || err.message);
      setError(err.response?.data?.message || err.message || 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  return (
    <div className="auth-shell min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-3xl">
        <div className="glass-card p-8 auth-panel shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">Create Account</h1>
            <p className="text-slate-600 dark:text-slate-300">Join Student Project Collaboration and start building amazing projects.</p>
          </div>

          <AlertMessage message={error} />

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-slate-800 dark:text-slate-100 font-semibold mb-2">Full Name</label>
              <input
                type="text"
                name="name"
                className={`w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition ${errors.name ? 'border-rose-400' : ''}`}
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter your full name"
                required
              />
              {errors.name && <p className="mt-2 text-sm text-rose-500">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-slate-800 dark:text-slate-100 font-semibold mb-2">Email Address</label>
              <input
                type="email"
                name="email"
                className={`w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition ${errors.email ? 'border-rose-400' : ''}`}
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Enter your email"
                required
              />
              {errors.email && <p className="mt-2 text-sm text-rose-500">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-slate-800 dark:text-slate-100 font-semibold mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  className={`w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 pr-12 text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition ${errors.password ? 'border-rose-400' : ''}`}
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Create a password (min 6 characters)"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
              {errors.password && <p className="mt-2 text-sm text-rose-500">{errors.password}</p>}
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 px-5 py-3 text-white font-semibold shadow-xl shadow-blue-500/20 transition hover:scale-[1.01]"
              disabled={loading}
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Creating account...
                </span>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>

          <div className="text-center mt-6 text-slate-600 dark:text-slate-300">
            <span>Already have an account? </span>
            <Link to="/login" className="font-semibold text-blue-500 hover:text-blue-400">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
