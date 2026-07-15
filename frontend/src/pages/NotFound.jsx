import React from 'react';
import { useNavigate } from 'react-router-dom';
import { EyeOff, MoveLeft } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors duration-300">
      <div className="glass dark:glass max-w-md w-full p-8 rounded-3xl shadow-2xl text-center space-y-6">
        <div className="inline-flex items-center justify-center p-5 bg-indigo-500/10 rounded-full text-indigo-500 animate-float">
          <EyeOff size={48} />
        </div>
        
        <div className="space-y-2">
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">404</h1>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-205">Page Not Found</h2>
          <p className="text-xs text-slate-550 dark:text-slate-400 leading-normal max-w-xs mx-auto">
            The page you are looking for doesn't exist, has been relocated, or is temporarily unavailable.
          </p>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-md shadow-indigo-500/10 text-xs cursor-pointer"
        >
          <MoveLeft size={14} />
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};

export default NotFound;
