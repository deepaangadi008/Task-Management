const Task = require('../models/Task');

// Helper to emit real-time socket events to a user
const emitTaskEvent = (req, eventName, data) => {
  const io = req.app.get('socketio');
  if (io && req.user) {
    const userIdStr = req.user._id.toString();
    io.to(userIdStr).emit(eventName, data);
  }
};

// @desc    Get all tasks for logged in user (with search, filter, sort, pagination)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    const { search, category, priority, status, sort, page = 1, limit = 10 } = req.query;

    // Base query to only fetch the logged-in user's tasks
    const query = { user: req.user._id };

    // Search by title (fuzzy search)
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    // Search by category
    if (category) {
      query.category = { $regex: category, $options: 'i' };
    }

    // Filter by priority
    if (priority && priority !== 'All') {
      query.priority = priority;
    }

    // Filter by status
    if (status && status !== 'All') {
      query.status = status;
    }

    // Pagination calculations
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Sorting options
    let sortQuery = {};
    if (sort === 'dueDateAsc') {
      sortQuery = { dueDate: 1 };
    } else if (sort === 'dueDateDesc') {
      sortQuery = { dueDate: -1 };
    } else if (sort === 'newest') {
      sortQuery = { createdAt: -1 };
    } else if (sort === 'oldest') {
      sortQuery = { createdAt: 1 };
    } else if (sort === 'alpha') {
      sortQuery = { title: 1 };
    } else {
      // Default fallback
      sortQuery = { createdAt: -1 };
    }

    const tasks = await Task.find(query)
      .sort(sortQuery)
      .skip(skip)
      .limit(limitNum);

    const totalTasks = await Task.countDocuments(query);

    res.json({
      tasks,
      page: pageNum,
      pages: Math.ceil(totalTasks / limitNum),
      total: totalTasks
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // Check ownership
    if (task.user.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('User not authorized');
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, category, priority, status, dueDate, tags } = req.body;

    if (!title) {
      res.status(400);
      throw new Error('Task title is required');
    }

    const task = new Task({
      user: req.user._id,
      title: title.trim(),
      description: description || '',
      category: category || 'General',
      priority: priority || 'medium',
      status: status || 'pending',
      dueDate: dueDate || null,
      tags: tags || []
    });

    const createdTask = await task.save();

    // Trigger Real-time event
    emitTaskEvent(req, 'taskCreated', createdTask);

    res.status(201).json(createdTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    const { title, description, category, priority, status, dueDate } = req.body;

    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // Check ownership
    if (task.user.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('User not authorized');
    }

    task.title = title || task.title;
    task.description = description !== undefined ? description : task.description;
    task.category = category || task.category;
    task.priority = priority || task.priority;
    task.status = status || task.status;
    task.dueDate = dueDate || task.dueDate;

    const updatedTask = await task.save();

    // Trigger Real-time event
    emitTaskEvent(req, 'taskUpdated', updatedTask);

    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      res.status(404);
      throw new Error('Task not found');
    }

    // Check ownership
    if (task.user.toString() !== req.user._id.toString()) {
      res.status(401);
      throw new Error('User not authorized');
    }

    await task.deleteOne();

    // Trigger Real-time event
    emitTaskEvent(req, 'taskDeleted', req.params.id);

    res.json({ message: 'Task removed successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard statistics for user tasks
// @route   GET /api/tasks/stats
// @access  Private
const getTaskStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const totalTasks = await Task.countDocuments({ user: userId });
    const completedTasks = await Task.countDocuments({
      user: userId,
      status: { $in: ['completed', 'Completed'] }
    });
    const pendingTasks = await Task.countDocuments({
      user: userId,
      status: { $in: ['pending', 'Pending'] }
    });
    const inProgressTasks = await Task.countDocuments({
      user: userId,
      status: { $in: ['in-progress', 'In Progress'] }
    });
    const highPriorityTasks = await Task.countDocuments({
      user: userId,
      priority: { $in: ['high', 'High'] }
    });

    // completion percentage
    const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    // Recent tasks (last 5)
    const recentTasks = await Task.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status priority dueDate createdAt');

    res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      highPriorityTasks,
      completionPercentage,
      recentTasks
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats
};
