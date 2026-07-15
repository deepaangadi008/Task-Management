import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import { toast } from 'react-toastify';
import { getAvatarGradient } from '../components/Sidebar';
import { User, Lock, CheckCircle, Clock, ListTodo, Loader2 } from 'lucide-react';
import api from '../utils/api';

const Profile = () => {
  const { user, updateProfile } = useAuth();
  const { stats } = useTasks();

  // Local Form states
  const [name, setName] = useState(user?.name || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || 'avatar-1');
  const [profileLoading, setProfileLoading] = useState(false);

  // Password States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);

  const avatars = ['avatar-1', 'avatar-2', 'avatar-3', 'avatar-4', 'avatar-5', 'avatar-6'];

  // Handle Profile Update
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }

    setProfileLoading(true);
    const result = await updateProfile({ name, avatar: selectedAvatar });
    setProfileLoading(false);

    if (result.success) {
      toast.success('Profile details updated!', { theme: 'colored' });
    } else {
      toast.error(result.error || 'Failed to update profile');
    }
  };

  // Handle Password Update
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      toast.error('Current password is required');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error('New passwords do not match');
      return;
    }

    setPasswordLoading(true);
    try {
      await api.put('/users/profile', {
        currentPassword,
        password: newPassword
      });
      toast.success('Password updated successfully!', { theme: 'colored' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update password';
      toast.error(message);
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Page Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Profile Workspace</h2>
        <p className="text-xs text-slate-400">
          Manage your personal details, select a profile visual, and reset access passwords.
        </p>
      </div>

      {/* User Card & Stats Footprint Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Profile Card */}
        <div className="glass dark:glass p-6 rounded-3xl shadow-sm text-center flex flex-col justify-center items-center space-y-4">
          <div
            className={`flex items-center justify-center w-24 h-24 rounded-3xl text-3xl font-black bg-gradient-to-tr shadow-lg ${getAvatarGradient(
              selectedAvatar
            )}`}
          >
            {user?.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white">{user?.name}</h3>
            <p className="text-xs text-slate-450 dark:text-slate-400">{user?.email}</p>
          </div>
        </div>

        {/* Task Metrics Footprint */}
        <div className="md:col-span-2 glass dark:glass p-6 rounded-3xl shadow-sm space-y-4 flex flex-col justify-center">
          <h4 className="text-xs font-bold text-slate-405 dark:text-slate-400 uppercase tracking-wide">
            Your Workspace Footprint
          </h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-indigo-500/5 text-center space-y-1">
              <ListTodo size={18} className="mx-auto text-indigo-500" />
              <p className="text-xl font-black text-slate-905 dark:text-white">{stats.totalTasks}</p>
              <p className="text-[10px] font-bold text-slate-400">Total Tasks</p>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-500/5 text-center space-y-1">
              <CheckCircle size={18} className="mx-auto text-emerald-500" />
              <p className="text-xl font-black text-slate-905 dark:text-white">{stats.completedTasks}</p>
              <p className="text-[10px] font-bold text-slate-400">Completed</p>
            </div>
            <div className="p-4 rounded-2xl bg-amber-500/5 text-center space-y-1">
              <Clock size={18} className="mx-auto text-amber-500" />
              <p className="text-xl font-black text-slate-905 dark:text-white">
                {stats.pendingTasks + stats.inProgressTasks}
              </p>
              <p className="text-[10px] font-bold text-slate-400">Active</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Update Profile Form */}
        <div className="glass dark:glass p-6 rounded-3xl shadow-sm space-y-5">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Account Details</h4>
            <p className="text-[11px] text-slate-400">Modify your displaying name and choose profile avatar color gradient</p>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-405">Displaying Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <User size={15} />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            {/* Avatar Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-405">Profile Theme Gradient</label>
              <div className="flex flex-wrap gap-2.5">
                {avatars.map((av) => (
                  <button
                    key={av}
                    type="button"
                    onClick={() => setSelectedAvatar(av)}
                    className={`w-9 h-9 rounded-xl bg-gradient-to-tr shadow-md cursor-pointer transition-all ${
                      selectedAvatar === av
                        ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900 scale-110'
                        : 'hover:scale-105 border border-slate-200 dark:border-slate-800'
                    } ${getAvatarGradient(av)}`}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={profileLoading}
              className="flex items-center justify-center gap-1.5 w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-500/10 disabled:opacity-75 text-xs cursor-pointer"
            >
              {profileLoading && <Loader2 size={13} className="animate-spin" />}
              Save Profile Changes
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="glass dark:glass p-6 rounded-3xl shadow-sm space-y-5">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Security & Access</h4>
            <p className="text-[11px] text-slate-400">Update your current password details to secure authentication</p>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-405">Current Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock size={15} />
                </span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-405">New Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock size={15} />
                </span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="•••••••• (Min. 6 chars)"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-405">Confirm New Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Lock size={15} />
                </span>
                <input
                  type="password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={passwordLoading}
              className="flex items-center justify-center gap-1.5 w-full py-2.5 px-4 bg-slate-850 hover:bg-slate-900 text-white font-bold rounded-xl transition-all shadow-md disabled:opacity-75 text-xs cursor-pointer"
            >
              {passwordLoading && <Loader2 size={13} className="animate-spin" />}
              Save Password Settings
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
