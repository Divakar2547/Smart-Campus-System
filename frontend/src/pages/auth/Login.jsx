import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const roleRoutes = { admin: '/admin', student: '/student', parent: '/parent', staff: '/staff', security: '/security' };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please enter email and password'); return; }
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(roleRoutes[user.role] || '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  const demoCredentials = [
    { role: 'Admin', email: 'admin@campusgate.edu', password: 'Admin@123', color: 'bg-red-50 border-red-200 text-red-700' },
    { role: 'Staff', email: 'staff1@campusgate.edu', password: 'Staff@123', color: 'bg-indigo-50 border-indigo-200 text-indigo-700' },
    { role: 'Security', email: 'security1@campusgate.edu', password: 'Security@123', color: 'bg-orange-50 border-orange-200 text-orange-700' },
    { role: 'Parent', email: 'parent1@campusgate.edu', password: 'Parent@123', color: 'bg-green-50 border-green-200 text-green-700' },
    { role: 'Student (H)', email: 'student1@campusgate.edu', password: 'Student@123', color: 'bg-blue-50 border-blue-200 text-blue-700' },
    { role: 'Student (D)', email: 'student3@campusgate.edu', password: 'Student@123', color: 'bg-sky-50 border-sky-200 text-sky-700' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

        {/* Branding */}
        <div className="text-white space-y-6 text-center lg:text-left">
          <div>
            <div className="text-5xl mb-3">🎓</div>
            <h1 className="text-4xl font-bold">CampusGate</h1>
            <p className="text-primary-200 text-lg mt-2">Smart Campus Access & Leave Management</p>
          </div>
          <div className="space-y-3 text-primary-200">
            {['Role-based access for all campus stakeholders', 'Real-time notifications via Socket.io', 'QR code gate pass system', 'Complete audit trail'].map((f) => (
              <div key={f} className="flex items-center gap-2"><span className="text-green-400">✓</span>{f}</div>
            ))}
          </div>
          {/* Demo credentials */}
          <div>
            <p className="text-primary-300 text-sm font-medium mb-2">Quick Login (click to fill):</p>
            <div className="grid grid-cols-2 gap-2">
              {demoCredentials.map((d) => (
                <button key={d.role} onClick={() => setForm({ email: d.email, password: d.password })}
                  className={`text-xs border rounded-lg px-3 py-2 text-left ${d.color} hover:opacity-80 transition-opacity`}>
                  <span className="font-semibold">{d.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Login form */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h2>
          <p className="text-gray-500 text-sm mb-6">Sign in to your account</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label">Email Address</label>
              <input type="email" name="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="form-input" placeholder="you@campusgate.edu" autoComplete="email" />
            </div>
            <div>
              <label className="form-label">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} name="password" value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="form-input pr-10" placeholder="••••••••" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm">
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary btn-lg w-full mt-2">
              {loading ? <span className="animate-spin">⏳</span> : '🔐'} {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-6">
            CampusGate v1.0 — Smart Campus Access System
          </p>
        </div>
      </div>
    </div>
  );
}
