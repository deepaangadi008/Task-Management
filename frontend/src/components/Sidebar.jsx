import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  LayoutGrid,
  CheckSquare,
  User,
  LogOut,
  Sun,
  Moon,
  X,
  ClipboardList
} from 'lucide-react';

// Export helper to resolve gradient classes for user avatars
export const getAvatarGradient = (avatarId) => {
  const gradients = {
    'avatar-1': 'from-pink-500 to-rose-500 text-white',
    'avatar-2': 'from-purple-500 to-indigo-500 text-white',
    'avatar-3': 'from-blue-500 to-cyan-500 text-white',
    'avatar-4': 'from-emerald-500 to-teal-500 text-white',
    'avatar-5': 'from-amber-500 to-orange-500 text-white',
    'avatar-6': 'from-fuchsia-500 to-purple-600 text-white'
  };
  return gradients[avatarId] || gradients['avatar-1'];
};

const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
    { name: 'Tasks', path: '/tasks', icon: CheckSquare },
    { name: 'Profile', path: '/profile', icon: User }
  ];

  const sidebarClasses = `
    fixed inset-y-0 left-0 z-50 flex flex-col w-64 border-r border-slate-200/50 dark:border-slate-800/50 
    bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl transition-all duration-300 ease-in-out
    md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}
  `;

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/20 dark:bg-slate-950/40 backdrop-blur-sm md:hidden"
        />
      )}

      <div className={sidebarClasses}>
        {/* Sidebar Header / Logo */}
        <div className="flex items-center justify-between h-20 px-6 border-b border-slate-200/50 dark:border-slate-800/50">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 shadow-md shadow-indigo-500/20 text-white animate-float">
              <ClipboardList size={22} />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-slate-900 to-indigo-600 dark:from-white dark:to-indigo-400 bg-clip-text text-transparent">
              VortexTask
            </span>
          </div>

          {/* Mobile Close Button */}
          <button
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Routes */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) => `
                  flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                  ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }
                `}
              >
                <Icon size={18} />
                {link.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Theme & User Profile Footer */}
        <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/50 space-y-4">
          {/* Theme Selector Toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center justify-between w-full p-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-850 transition-all text-xs font-medium text-slate-500 dark:text-slate-400"
          >
            <span className="flex items-center gap-2">
              {isDarkMode ? <Moon size={15} /> : <Sun size={15} />}
              {isDarkMode ? 'Dark Theme' : 'Light Theme'}
            </span>
            <div className="w-8 h-4 rounded-full bg-slate-200 dark:bg-slate-700 relative p-0.5 transition-colors">
              <div
                className={`w-3 h-3 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  isDarkMode ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </div>
          </button>

          {/* User Card */}
          {user && (
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/20">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-xl font-bold bg-gradient-to-tr shadow-inner shrink-0 ${getAvatarGradient(
                  user.avatar
                )}`}
              >
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold truncate text-slate-850 dark:text-white">
                  {user.name}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {user.email}
                </p>
              </div>
              <button
                onClick={handleLogout}
                title="Log Out"
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
