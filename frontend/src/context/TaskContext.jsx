import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { useAuth } from './AuthContext';
import io from 'socket.io-client';

const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    highPriorityTasks: 0,
    completionPercentage: 0
  });

  const [filters, setFiltersState] = useState({
    search: '',
    category: '',
    priority: 'All',
    status: 'All',
    sort: 'newest',
    page: 1,
    limit: 8
  });

  const [totalPages, setTotalPages] = useState(1);
  const [totalTasksCount, setTotalTasksCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  const setFilters = useCallback((newFilters) => {
    setFiltersState((prev) => ({
      ...prev,
      ...newFilters,
      // Default reset page to 1 on filter/search change unless page is explicitly passed
      page: newFilters.page !== undefined ? newFilters.page : 1
    }));
  }, []);

  const fetchTasks = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { search, category, priority, status, sort, page, limit } = filters;
      const params = {
        search,
        category,
        priority,
        status,
        sort,
        page,
        limit
      };
      const { data } = await api.get('/tasks', { params });
      setTasks(data.tasks);
      setTotalPages(data.pages);
      setTotalTasksCount(data.total);
    } catch (error) {
      console.error('Error fetching tasks', error);
    } finally {
      setLoading(false);
    }
  }, [user, filters]);

  const fetchStats = useCallback(async () => {
    if (!user) return;
    setStatsLoading(true);
    try {
      const { data } = await api.get('/tasks/stats');
      setStats(data);
    } catch (error) {
      console.error('Error fetching task stats', error);
    } finally {
      setStatsLoading(false);
    }
  }, [user]);

  // Initial load
  useEffect(() => {
    if (user) {
      fetchTasks();
      fetchStats();
    } else {
      setTasks([]);
      setStats({
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        inProgressTasks: 0,
        highPriorityTasks: 0,
        completionPercentage: 0
      });
    }
  }, [user, filters.page, filters.limit, fetchTasks, fetchStats]);

  // Effect to handle search, category, priority, status, and sort changes (debouncing handles search outside)
  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user, filters.search, filters.category, filters.priority, filters.status, filters.sort, fetchTasks]);

  // Connect to Socket.IO and establish real-time listeners
  useEffect(() => {
    if (!user) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;
    const socket = io(socketUrl);

    socket.on('connect', () => {
      console.log('Socket.IO connected successfully');
      setSocketConnected(true);
      socket.emit('join', user._id);
    });

    socket.on('disconnect', () => {
      console.log('Socket.IO disconnected');
      setSocketConnected(false);
    });

    const refreshData = () => {
      console.log('Real-time event received. Refreshing list & dashboard metrics.');
      fetchTasks();
      fetchStats();
    };

    socket.on('taskCreated', refreshData);
    socket.on('taskUpdated', refreshData);
    socket.on('taskDeleted', refreshData);

    return () => {
      socket.disconnect();
    };
  }, [user, fetchTasks, fetchStats]);

  // Fallback Polling interval if Socket.IO is down/disconnected
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      if (!socketConnected) {
        console.log('Websocket inactive. Synchronizing state via fallback polling...');
        fetchTasks();
        fetchStats();
      }
    }, 10000); // Poll every 10 seconds

    return () => clearInterval(interval);
  }, [user, socketConnected, fetchTasks, fetchStats]);

  // CRUD API wrappers
  const createTask = async (taskData) => {
    try {
      const { data } = await api.post('/tasks', taskData);
      if (!socketConnected) {
        fetchTasks();
        fetchStats();
      }
      return { success: true, data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create task';
      return { success: false, error: message };
    }
  };

  const updateTask = async (id, taskData) => {
    try {
      const { data } = await api.put(`/tasks/${id}`, taskData);
      if (!socketConnected) {
        fetchTasks();
        fetchStats();
      }
      return { success: true, data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update task';
      return { success: false, error: message };
    }
  };

  const deleteTask = async (id) => {
    try {
      const { data } = await api.delete(`/tasks/${id}`);
      if (!socketConnected) {
        fetchTasks();
        fetchStats();
      }
      return { success: true, data };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete task';
      return { success: false, error: message };
    }
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        stats,
        filters,
        totalPages,
        totalTasksCount,
        loading,
        statsLoading,
        socketConnected,
        setFilters,
        createTask,
        updateTask,
        deleteTask,
        refreshTasks: fetchTasks,
        refreshStats: fetchStats
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => useContext(TaskContext);
