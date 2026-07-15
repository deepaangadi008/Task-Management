import React, { Component } from 'react';
import { AlertOctagon, RotateCcw } from 'lucide-react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors duration-300">
          <div className="glass dark:glass max-w-md w-full p-8 rounded-3xl shadow-2xl text-center space-y-6">
            <div className="inline-flex items-center justify-center p-4 bg-rose-500/10 rounded-full text-rose-500 animate-pulse">
              <AlertOctagon size={48} />
            </div>
            
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
                Something went wrong
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                An unexpected error occurred. Don't worry, your data is safe. Let's try reloading the workspace.
              </p>
            </div>

            {this.state.error && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-950/40 rounded-xl text-left">
                <p className="text-xs font-mono text-rose-600 dark:text-rose-400 break-all">
                  {this.state.error.toString()}
                </p>
              </div>
            )}

            <button
              onClick={this.handleReset}
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-all shadow-lg hover:shadow-indigo-500/20"
            >
              <RotateCcw size={16} />
              Reset App Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
