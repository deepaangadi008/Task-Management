import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useTasks } from '../context/TaskContext';
import { Wifi, WifiOff } from 'lucide-react';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { socketConnected } = useTasks();

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Sidebar - Desktop & Mobile Drawer */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />

        {/* Dynamic Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto relative">
          {children}

          {/* Connection Sync Indicator (floating bottom right) */}
          <div className="fixed bottom-4 right-4 z-40">
            {socketConnected ? (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium rounded-full border border-emerald-500/20 shadow-lg backdrop-blur-md">
                <Wifi size={12} className="animate-pulse" />
                Live Sync
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-medium rounded-full border border-amber-500/20 shadow-lg backdrop-blur-md">
                <WifiOff size={12} />
                Polling Sync
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
