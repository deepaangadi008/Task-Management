import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../context/TaskContext';
import {
  ClipboardList,
  CheckCircle,
  Clock,
  AlertCircle,
  AlertTriangle,
  Plus,
  ArrowRight,
  TrendingUp,
  Calendar,
  Sparkles
} from 'lucide-react';
import api from '../utils/api';

const Dashboard = () => {
  const { user } = useAuth();
  const { stats, statsLoading, socketConnected } = useTasks();
  const [recentTasks, setRecentTasks] = useState([]);
  const [recentLoading, setRecentLoading] = useState(false);
  const navigate = useNavigate();

  // Fetch the 5 most recent tasks manually on mount or socket updates
  const fetchRecentTasks = useCallback(async () => {
    if (!user) return;
    setRecentLoading(true);
    try {
      const { data } = await api.get('/tasks', {
        params: { limit: 5, sort: 'newest' }
      });
      setRecentTasks(data.tasks);
    } catch (error) {
      console.error('Failed to load recent tasks', error);
    } finally {
      setRecentLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchRecentTasks();
  }, [fetchRecentTasks]);

  // Hook into Socket.IO notifications to reload recent tasks list in real-time
  useEffect(() => {
    if (!socketConnected) return;
    // We can fetch recent tasks on window event triggers or manual sockets
    fetchRecentTasks();
  }, [socketConnected, stats, fetchRecentTasks]); // Trigger when stats change since they change on socket events!

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Resolve priority colors
  const getPriorityStyle = (priority) => {
    switch (priority) {
      case 'High':
        return 'text-rose-600 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-950/20 dark:border-rose-950/40';
      case 'Medium':
        return 'text-amber-600 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-950/20 dark:border-amber-950/40';
      default:
        return 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/20 dark:border-emerald-950/40';
    }
  };

  // Resolve status color indicators
  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-500';
      case 'In Progress':
        return 'bg-indigo-500';
      default:
        return 'bg-slate-400 dark:bg-slate-500';
    }
  };

  const statCards = [
    {
      title: 'Total Tasks',
      value: stats.totalTasks,
      icon: ClipboardList,
      color: 'from-blue-500 to-indigo-500 text-blue-500',
      bg: 'bg-blue-500/5'
    },
    {
      title: 'Completed',
      value: stats.completedTasks,
      icon: CheckCircle,
      color: 'from-emerald-500 to-teal-500 text-emerald-500',
      bg: 'bg-emerald-500/5'
    },
    {
      title: 'In Progress',
      value: stats.inProgressTasks,
      icon: Clock,
      color: 'from-indigo-500 to-purple-500 text-indigo-500',
      bg: 'bg-indigo-500/5'
    },
    {
      title: 'Pending',
      value: stats.pendingTasks,
      icon: AlertCircle,
      color: 'from-slate-400 to-slate-500 text-slate-500',
      bg: 'bg-slate-500/5'
    },
    {
      title: 'High Priority',
      value: stats.highPriorityTasks,
      icon: AlertTriangle,
      color: 'from-rose-500 to-orange-500 text-rose-500',
      bg: 'bg-rose-500/5'
    }
  ];

  return (
    <div className="space-y-8 animate-gradient">
      {/* Welcome Banner */}
      <div className="relative p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-800 text-white overflow-hidden shadow-xl shadow-indigo-600/10">
        <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-12 w-64 h-64 bg-white/5 rounded-full blur-2xl" />
        <div className="absolute bottom-0 left-0 transform -translate-x-12 translate-y-12 w-64 h-64 bg-purple-500/10 rounded-full blur-2xl" />

        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-white/10 w-fit rounded-full text-xs font-semibold backdrop-blur-md">
            <Sparkles size={13} className="text-amber-300" />
            <span>Productivity Workspace Ready</span>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Welcome back, {user?.name || 'Workspace User'}!
            </h1>
            <p className="text-slate-100/80 text-sm max-w-xl font-medium">
              Here is an overview of your current milestones. You have{' '}
              <strong className="text-white font-bold">{stats.pendingTasks + stats.inProgressTasks}</strong> tasks to focus on today. Keep up the great work!
            </p>
          </div>

          {/* completion stats progress bar */}
          <div className="pt-2 max-w-md space-y-2">
            <div className="flex justify-between items-center text-xs font-bold">
              <span>Overall Completion Progress</span>
              <span>{stats.completionPercentage}%</span>
            </div>
            <div className="w-full h-2.5 bg-white/15 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-500 ease-out"
                style={{ width: `${stats.completionPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={`glass dark:glass p-5 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between relative group ${
                idx === 4 && 'col-span-2 lg:col-span-1'
              }`}
            >
              {statsLoading ? (
                <div className="space-y-4 w-full">
                  <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-2/3 animate-pulse" />
                  <div className="h-8 bg-slate-350 dark:bg-slate-700 rounded-md w-1/2 animate-pulse" />
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {card.title}
                    </span>
                    <div className={`p-2 rounded-xl bg-slate-100 dark:bg-slate-800 ${card.color} group-hover:scale-110 transition-transform`}>
                      <Icon size={16} />
                    </div>
                  </div>
                  <div className="mt-4">
                    <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                      {card.value}
                    </span>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Main Grid: Recents + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tasks */}
        <div className="lg:col-span-2 glass dark:glass p-6 rounded-3xl shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Recent Tasks
              </h3>
              <p className="text-[11px] text-slate-400">
                Your latest created or updated items
              </p>
            </div>
            <button
              onClick={() => navigate('/tasks')}
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Workspace
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="space-y-3.5">
            {recentLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-100/50 dark:bg-slate-900/50 animate-pulse">
                  <div className="space-y-2 w-1/2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4" />
                    <div className="h-3 bg-slate-150 dark:bg-slate-850 rounded-md w-1/2" />
                  </div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded-md w-16" />
                </div>
              ))
            ) : recentTasks.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <div className="inline-flex items-center justify-center p-4 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-400">
                  <ClipboardList size={32} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No tasks found</p>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">Get started by creating your first task in the quick actions menu.</p>
                </div>
              </div>
            ) : (
              recentTasks.map((task) => (
                <div
                  key={task._id}
                  onClick={() => navigate('/tasks')}
                  className="flex items-center justify-between p-4 rounded-2xl bg-white/40 dark:bg-slate-950/20 border border-slate-150/40 dark:border-slate-800/10 hover:border-slate-250 dark:hover:border-slate-750 hover:bg-white/70 dark:hover:bg-slate-900/40 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${getStatusColor(task.status)}`} />
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-850 font-semibold">{task.category}</span>
                        <span className="flex items-center gap-1">
                          <Calendar size={10} />
                          {formatDate(task.dueDate)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${getPriorityStyle(task.priority)}`}>
                    {task.priority}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="glass dark:glass p-6 rounded-3xl shadow-sm space-y-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Quick Actions
              </h3>
              <p className="text-[11px] text-slate-400">
                Shortcuts to get started quickly
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <button
                onClick={() => navigate('/tasks')}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/10 transition-all cursor-pointer justify-center"
              >
                <Plus size={16} />
                Create New Task
              </button>

              <button
                onClick={() => navigate('/profile')}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-250 font-semibold text-xs transition-all border border-slate-200/50 dark:border-slate-750/30 cursor-pointer justify-center"
              >
                Configure Profile
              </button>

              <button
                onClick={() => navigate('/tasks')}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-white hover:bg-slate-50 dark:bg-slate-950 dark:hover:bg-slate-900/60 text-indigo-600 dark:text-indigo-400 font-bold text-xs transition-all border border-indigo-100 dark:border-indigo-950/40 cursor-pointer justify-center"
              >
                Manage Task Filters
              </button>
            </div>
          </div>

          {/* Motivational widget */}
          <div className="p-4 bg-gradient-to-tr from-amber-500/10 to-orange-500/10 border border-amber-500/10 rounded-2xl flex gap-3.5 items-start mt-6">
            <div className="p-2 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl shrink-0">
              <TrendingUp size={16} />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Consistency pays off</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
                Check off your In Progress tasks to instantly boost your completion rate today!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
