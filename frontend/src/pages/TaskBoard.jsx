import React, { useState, useEffect, useRef } from 'react';
import { useTasks } from '../context/TaskContext';
import { toast } from 'react-toastify';
import {
  Search,
  Plus,
  Grid,
  List,
  Calendar,
  Tag,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Trash2,
  CheckCircle2,
  X,
  ClipboardList,
  AlertCircle,
  HelpCircle,
  Loader2
} from 'lucide-react';

const TaskBoard = () => {
  const {
    tasks,
    filters,
    totalPages,
    totalTasksCount,
    loading,
    setFilters,
    createTask,
    updateTask,
    deleteTask
  } = useTasks();

  // Search & Category Local states (for debouncing)
  const [searchVal, setSearchVal] = useState(filters.search);
  const [categoryVal, setCategoryVal] = useState(filters.category);

  // View States
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'

  // Modal control states
  const [isModalOpen, setIsModalOpen] = useState(false); // Create/Edit Modal
  const [modalType, setModalType] = useState('create'); // 'create' | 'edit'
  const [selectedTask, setSelectedTask] = useState(null);

  // Delete confirmation modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  // Modal Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [priority, setPriority] = useState('Medium');
  const [status, setStatus] = useState('Pending');
  const [dueDate, setDueDate] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Alarm sound
  const alarmRef = useRef(new Audio('/sounds/alarm.mp3'));

  // Debouncing search filters
  useEffect(() => {
    const handler = setTimeout(() => {
      setFilters({ search: searchVal });
    }, 400);

    return () => clearTimeout(handler);
  }, [searchVal, setFilters]);

  // Debouncing category filters
  useEffect(() => {
    const handler = setTimeout(() => {
      setFilters({ category: categoryVal });
    }, 400);

    return () => clearTimeout(handler);
  }, [categoryVal, setFilters]);

  // Task reminder alarm
  useEffect(() => {
    if ('Notification' in window && Notification.permission !== 'granted') {
      Notification.requestPermission();
    }

    const timer = setInterval(() => {
      tasks.forEach((task) => {
        if (task.status === 'Completed') return;
        if (!task.dueDate) return;

        const due = new Date(task.dueDate);
        const now = new Date();

        if (now >= due) {
          alarmRef.current.play().catch(() => {});

          if (Notification.permission === 'granted') {
            new Notification('⏰ Task Reminder', {
              body: `${task.title} is overdue!`
            });
          }

          toast.warning(`⚠️ ${task.title} is overdue!`, {
            autoClose: 5000
          });
        }
      });
    }, 60000);

    return () => clearInterval(timer);
  }, [tasks]);

  // Handle open creation modal
  const handleOpenCreateModal = () => {
    setModalType('create');
    setSelectedTask(null);
    setTitle('');
    setDescription('');
    setCategory('General');
    setPriority('Medium');
    setStatus('Pending');
    // Set due date default to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setDueDate(tomorrow.toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  // Handle open editing modal
  const handleOpenEditModal = (task) => {
    setModalType('edit');
    setSelectedTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setCategory(task.category);
    setPriority(task.priority);
    setStatus(task.status);
    setDueDate(new Date(task.dueDate).toISOString().split('T')[0]);
    setIsModalOpen(true);
  };

  // Handle open delete modal
  const handleOpenDeleteModal = (task) => {
    setTaskToDelete(task);
    setIsDeleteModalOpen(true);
  };

  // Handle Create/Update Form Submit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Task title is required');
      return;
    }
    if (!dueDate) {
      toast.error('Due date is required');
      return;
    }

    setFormLoading(true);
    const taskPayload = {
      title,
      description,
      category,
      priority,
      status,
      dueDate
    };

    let result;
    if (modalType === 'create') {
      result = await createTask(taskPayload);
    } else {
      result = await updateTask(selectedTask._id, taskPayload);
    }

    setFormLoading(false);

    if (result.success) {
      toast.success(
        modalType === 'create'
          ? 'Task created successfully!'
          : 'Task updated successfully!',
        { theme: 'colored' }
      );
      setIsModalOpen(false);
    } else {
      toast.error(result.error || 'Operation failed');
    }
  };

  // Handle delete execution
  const handleDeleteConfirm = async () => {
    if (!taskToDelete) return;
    setFormLoading(true);
    const result = await deleteTask(taskToDelete._id);
    setFormLoading(false);
    setIsDeleteModalOpen(false);
    if (result.success) {
      toast.success('Task removed successfully!', { theme: 'colored' });
    } else {
      toast.error(result.error || 'Failed to remove task');
    }
  };

  // Quickly toggle task completion status directly from the card checkbox
  const handleQuickStatusToggle = async (task) => {
    const nextStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    const result = await updateTask(task._id, { status: nextStatus });
    if (result.success) {
      toast.success(`Task marked as ${nextStatus}`, { theme: 'colored', autoClose: 1500 });
    } else {
      toast.error(result.error || 'Failed to update task status');
    }
  };

  // Date styling and overdue utilities
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isOverdue = (task) => {
    if (task.status === 'Completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(task.dueDate);
    due.setHours(0, 0, 0, 0);
    return due < today;
  };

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

  return (
    <div className="space-y-6">
      {/* Workspace Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Task Workspace</h2>
          <p className="text-xs text-slate-400">
            Create, organise, and prioritize your workload. Updates sync instantly.
          </p>
        </div>
        <button
          onClick={handleOpenCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-500/10 transition-all cursor-pointer w-full sm:w-auto text-center"
        >
          <Plus size={16} />
          Create Task
        </button>
      </div>

      {/* Filtering, Search & Sorting Controls Grid */}
      <div className="glass dark:glass p-4 rounded-2xl shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {/* Search box */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Search size={15} />
            </span>
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search by title..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Category filter */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
              <Tag size={15} />
            </span>
            <input
              type="text"
              value={categoryVal}
              onChange={(e) => setCategoryVal(e.target.value)}
              placeholder="Filter by category..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Priority filter */}
          <div>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ priority: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="High">High Priority</option>
            </select>
          </div>

          {/* Status filter */}
          <div>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ status: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-slate-200/30 dark:border-slate-800/35 pt-4 gap-4">
          {/* Sorting */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sort by:</span>
            <select
              value={filters.sort}
              onChange={(e) => setFilters({ sort: e.target.value })}
              className="px-2.5 py-1.5 border border-slate-200/80 dark:border-slate-800/85 bg-white/40 dark:bg-slate-950/40 rounded-lg text-[11px] font-semibold focus:outline-none"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="dueDateAsc">Due Date (Soonest)</option>
              <option value="dueDateDesc">Due Date (Latest)</option>
              <option value="alpha">Alphabetical (A-Z)</option>
            </select>
          </div>

          {/* View Toggles & counts */}
          <div className="flex items-center gap-4 justify-between sm:justify-end">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-450">
              Showing <strong className="text-slate-800 dark:text-white font-bold">{totalTasksCount}</strong> items
            </span>

            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-0.5 rounded-lg border border-slate-200/10">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-slate-855 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-650'
                }`}
              >
                <Grid size={15} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-855 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-650'
                }`}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Task Listing Section */}
      {loading ? (
        /* Skeleton loading grid */
        <div className={viewMode === 'grid' ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4' : 'space-y-3'}>
          {Array.from({ length: filters.limit }).map((_, i) => (
            <div
              key={i}
              className="glass p-5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 animate-pulse space-y-4"
            >
              <div className="flex justify-between items-center">
                <div className="w-1/3 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
                <div className="w-1/5 h-4 bg-slate-250 dark:bg-slate-750 rounded-md" />
              </div>
              <div className="space-y-2">
                <div className="w-full h-5 bg-slate-200 dark:bg-slate-800 rounded-md" />
                <div className="w-2/3 h-4 bg-slate-150 dark:bg-slate-850 rounded-md" />
              </div>
              <div className="pt-4 flex justify-between border-t border-slate-100 dark:border-slate-800/10">
                <div className="w-1/4 h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
                <div className="w-1/6 h-5 bg-slate-250 dark:bg-slate-750 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : tasks.length === 0 ? (
        /* Empty states */
        <div className="glass dark:glass py-20 rounded-3xl text-center space-y-4 max-w-lg mx-auto">
          <div className="inline-flex items-center justify-center p-5 bg-indigo-50 dark:bg-slate-900 rounded-full text-indigo-500 animate-float">
            <ClipboardList size={40} />
          </div>
          <div className="space-y-1.5 px-4">
            <h4 className="text-base font-bold text-slate-805 dark:text-slate-200">No tasks found</h4>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              We couldn't find any tasks matching your filters. Try clearing filters or create a new task.
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={handleOpenCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-indigo-500/10 cursor-pointer"
            >
              <Plus size={14} />
              Add Task Now
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        /* Grid Layout */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tasks.map((task) => (
            <div
              key={task._id}
              className={`glass dark:glass p-5 rounded-2xl shadow-sm border hover:border-slate-300 dark:hover:border-slate-800 hover:shadow-md transition-all duration-300 flex flex-col justify-between group h-full relative ${
                task.status === 'Completed' ? 'opacity-85 hover:opacity-100' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center gap-2">
                  <span className="px-2 py-0.5 text-[9px] font-bold rounded bg-slate-100 dark:bg-slate-850 text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    {task.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isOverdue(task) && (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-bold rounded bg-rose-500/10 text-rose-500 border border-rose-500/20">
                        <AlertCircle size={9} />
                        Overdue
                      </span>
                    )}
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getPriorityStyle(task.priority)}`}>
                      {task.priority}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h4
                    className={`text-sm font-bold text-slate-850 dark:text-slate-150 line-clamp-2 ${
                      task.status === 'Completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''
                    }`}
                  >
                    {task.title}
                  </h4>
                  {task.description && (
                    <p className="text-xs text-slate-400 dark:text-slate-450 line-clamp-2 leading-relaxed">
                      {task.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/10 flex justify-between items-center">
                <div className="flex items-center gap-1.5 text-[10px] text-slate-450 dark:text-slate-400 font-semibold">
                  <Calendar size={12} />
                  <span>{formatDate(task.dueDate)}</span>
                </div>

                <div className="flex items-center gap-1">
                  {/* Status checkbox */}
                  <button
                    onClick={() => handleQuickStatusToggle(task)}
                    title={task.status === 'Completed' ? 'Mark Pending' : 'Mark Completed'}
                    className={`p-1.5 rounded-lg border transition-colors ${
                      task.status === 'Completed'
                        ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10'
                        : 'text-slate-400 hover:text-indigo-500 border-slate-200 dark:border-slate-800 hover:border-indigo-500/20'
                    }`}
                  >
                    <CheckCircle2 size={13} />
                  </button>

                  {/* Edit button */}
                  <button
                    onClick={() => handleOpenEditModal(task)}
                    title="Edit Task"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Edit2 size={13} />
                  </button>

                  {/* Delete button */}
                  <button
                    onClick={() => handleOpenDeleteModal(task)}
                    title="Delete Task"
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 hover:border-rose-500/20 transition-colors"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List Layout */
        <div className="space-y-2.5">
          {tasks.map((task) => (
            <div
              key={task._id}
              className={`glass dark:glass p-4 rounded-xl shadow-sm border hover:border-slate-300 dark:hover:border-slate-800 hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                task.status === 'Completed' ? 'opacity-85 hover:opacity-100' : ''
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {/* quick complete checkbox */}
                <button
                  onClick={() => handleQuickStatusToggle(task)}
                  className={`p-1 rounded-full border shrink-0 transition-colors ${
                    task.status === 'Completed'
                      ? 'text-emerald-500 border-emerald-500/20 bg-emerald-500/10'
                      : 'text-slate-300 hover:text-indigo-500 dark:text-slate-700 border-slate-300 dark:border-slate-750'
                  }`}
                >
                  <CheckCircle2 size={15} />
                </button>

                <div className="min-w-0 space-y-1">
                  <h4
                    className={`text-xs font-bold truncate text-slate-800 dark:text-slate-205 ${
                      task.status === 'Completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''
                    }`}
                  >
                    {task.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400 font-medium">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-850 font-semibold">{task.category}</span>
                    <span className="flex items-center gap-1">
                      <Calendar size={10} />
                      {formatDate(task.dueDate)}
                    </span>
                    {isOverdue(task) && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-500 font-bold border border-rose-500/20">
                        Overdue
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 justify-end shrink-0 pl-7 sm:pl-0 border-t border-slate-100 sm:border-t-0 pt-2 sm:pt-0 dark:border-slate-800/10">
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${getPriorityStyle(task.priority)}`}>
                  {task.priority}
                </span>

                <div className="flex items-center gap-1.5 pl-3 border-l border-slate-250/20 dark:border-slate-750/30">
                  <button
                    onClick={() => handleOpenEditModal(task)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-450 hover:text-indigo-650 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Edit2 size={12} />
                  </button>
                  <button
                    onClick={() => handleOpenDeleteModal(task)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-455 hover:text-rose-550 hover:bg-rose-500/10 transition-colors"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controller */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200/40 dark:border-slate-800/40 pt-6">
          <button
            onClick={() => setFilters({ page: Math.max(1, filters.page - 1) })}
            disabled={filters.page === 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-850 disabled:opacity-50 disabled:pointer-events-none text-xs font-bold cursor-pointer transition-colors"
          >
            <ChevronLeft size={14} />
            Prev
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }).map((_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => setFilters({ page: p })}
                  className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    filters.page === p
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/10'
                      : 'border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-850 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-850'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setFilters({ page: Math.min(totalPages, filters.page + 1) })}
            disabled={filters.page === totalPages}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-850 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-850 disabled:opacity-50 disabled:pointer-events-none text-xs font-bold cursor-pointer transition-colors"
          >
            Next
            <ChevronRight size={14} />
          </button>
        </div>
      )}

      {/* CREATE / EDIT DYNAMIC MODAL SHEET */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 dark:bg-slate-950/50 backdrop-blur-sm">
          <div className="glass dark:glass max-w-lg w-full rounded-3xl shadow-2xl relative overflow-hidden transition-all scale-100 animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex justify-between items-center px-6 py-5 border-b border-slate-200/50 dark:border-slate-805/50">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {modalType === 'create' ? 'Create Workspace Task' : 'Edit Task details'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body / Scrollable Form */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
              {/* Task Title */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Task Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Review quarterly documentation..."
                  className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              {/* Task Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Outline key project deliverables and assign roles..."
                  rows={3}
                  className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
                />
              </div>

              {/* Category Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Category Tag</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value || 'General')}
                  placeholder="Marketing, Dev, Personal..."
                  className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Priority Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Priority Level</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                  </select>
                </div>

                {/* Status Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                  >
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              {/* Due Date */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>

              {/* Footer Actions */}
              <div className="pt-4 border-t border-slate-200/50 dark:border-slate-800/50 flex items-center justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-850 hover:bg-slate-100 dark:text-slate-450 dark:hover:text-white dark:hover:bg-slate-850 transition-colors text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all text-xs flex items-center gap-1.5 shadow-md shadow-indigo-500/10 cursor-pointer disabled:opacity-75"
                >
                  {formLoading && <Loader2 size={13} className="animate-spin" />}
                  {modalType === 'create' ? 'Create Task' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRMATION BEFORE DELETE MODAL */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 dark:bg-slate-950/50 backdrop-blur-sm">
          <div className="glass dark:glass max-w-sm w-full p-6 rounded-3xl shadow-2xl relative overflow-hidden transition-all scale-100 animate-in fade-in zoom-in-95 duration-200 space-y-5 text-center">
            <div className="inline-flex items-center justify-center p-3 bg-rose-500/10 rounded-full text-rose-500">
              <HelpCircle size={32} />
            </div>

            <div className="space-y-1.5">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">Delete task permanently?</h4>
              <p className="text-xs text-slate-400 leading-normal px-2">
                Are you sure you want to remove <strong className="text-slate-800 dark:text-slate-200">"{taskToDelete?.title}"</strong>? This action is irreversible.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-850 hover:bg-slate-100 dark:text-slate-450 dark:hover:text-white dark:hover:bg-slate-850 transition-colors text-xs font-bold cursor-pointer"
              >
                Keep Task
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={formLoading}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold transition-all text-xs flex items-center gap-1.5 shadow-md shadow-rose-500/10 cursor-pointer disabled:opacity-75"
              >
                {formLoading && <Loader2 size={13} className="animate-spin" />}
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskBoard;
