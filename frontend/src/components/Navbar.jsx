import React from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Menu, Sun, Moon, Sparkles } from 'lucide-react';
import { getAvatarGradient } from './Sidebar';

const Navbar = ({ onMenuClick }) => {
  const { user } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const location = useLocation();

  // Resolve page header names dynamically
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard':
        return 'Dashboard';
      case '/tasks':
        return 'Task Workspace';
      case '/profile':
        return 'Profile Hub';
      default:
        return 'Overview';
    }
  };

  // Get dynamic greeting based on system hours
  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-20 px-4 sm:px-6 lg:px-8 bg-slate-50/70 dark:bg-slate-950/70 backdrop-blur-md border-b border-slate-200/40 dark:border-slate-800/40 transition-all duration-300">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger menu toggle */}
        <button
          onClick={onMenuClick}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800 md:hidden transition-colors"
        >
          <Menu size={20} />
        </button>

        {/* Dynamic Title */}
        <div className="hidden sm:block">
          <h1 className="text-xl font-bold text-slate-950 dark:text-white">
            {getPageTitle()}
          </h1>
        </div>
      </div>

      {/* Right Navbar Controls */}
      <div className="flex items-center gap-4">
        {/* Greeting block (Desktops) */}
        {user && (
          <div className="hidden md:flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 font-medium">
            <Sparkles size={14} className="text-amber-500" />
            <span>{getGreeting()}, <strong className="text-slate-800 dark:text-slate-200 font-semibold">{user.name}</strong></span>
          </div>
        )}

        {/* Theme toggle icon shortcut */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl border border-slate-200/40 dark:border-slate-800/40 hover:bg-slate-200/50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all"
          title="Toggle Theme"
        >
          {isDarkMode ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Compact User Identity Badge */}
        {user && (
          <div className="flex items-center gap-2 pl-3 border-l border-slate-200/60 dark:border-slate-800/60">
            <div
              className={`flex items-center justify-center w-9 h-9 rounded-xl font-bold bg-gradient-to-tr text-xs shrink-0 select-none ${getAvatarGradient(
                user.avatar
              )}`}
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
