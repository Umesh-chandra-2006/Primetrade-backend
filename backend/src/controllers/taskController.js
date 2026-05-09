const Task = require('../models/Task');
const logger = require('../config/logger');
const { getRedisClient } = require('../config/redis');

// Helper function to invalidate cache
const invalidateCache = async (userId) => {
  const redisClient = getRedisClient();
  if (redisClient) {
    try {
      await redisClient.del(`tasks:${userId}`);
      await redisClient.del('tasks:admin:all');
      logger.info(`Cache invalidated for user: ${userId}`);
    } catch (err) {
      logger.error(`Redis cache invalidation error: ${err.message}`);
    }
  }
};

exports.createTask = async (req, res) => {
  try {
    const { title, description, status, priority } = req.body;
    const task = await Task.create({
      title,
      description,
      status,
      priority,
      userId: req.user.id,
    });
    
    logger.info(`Task created by user ${req.user.id}: ${task.id}`);
    await invalidateCache(req.user.id);
    
    res.status(201).json(task);
  } catch (error) {
    logger.error(`Create task error: ${error.message}`);
    res.status(500).json({ message: 'Server error creating task' });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const redisClient = getRedisClient();
    const cacheKey = `tasks:${req.user.id}`;

    // Try reading from Redis first
    if (redisClient) {
      const cachedTasks = await redisClient.get(cacheKey);
      if (cachedTasks) {
        logger.info(`Cache hit for user tasks: ${req.user.id}`);
        return res.json(JSON.parse(cachedTasks));
      }
    }

    // Cache miss, read from MongoDB
    const tasks = await Task.find({ userId: req.user.id });
    
    if (redisClient) {
      // Store in Redis, expire after 1 hour (3600 seconds)
      await redisClient.setEx(cacheKey, 3600, JSON.stringify(tasks));
      logger.info(`Cache miss for user tasks: ${req.user.id}. Data cached.`);
    }

    res.json(tasks);
  } catch (error) {
    logger.error(`Get tasks error: ${error.message}`);
    res.status(500).json({ message: 'Server error fetching tasks' });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    logger.error(`Get task by id error: ${error.message}`);
    res.status(500).json({ message: 'Server error fetching task' });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { title, description, status, priority } = req.body;
    const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (title) task.title = title;
    if (description) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;

    await task.save();
    
    logger.info(`Task updated: ${task.id}`);
    await invalidateCache(req.user.id);

    res.json(task);
  } catch (error) {
    logger.error(`Update task error: ${error.message}`);
    res.status(500).json({ message: 'Server error updating task' });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    logger.info(`Task deleted: ${task._id}`);
    await invalidateCache(req.user.id);

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    logger.error(`Delete task error: ${error.message}`);
    res.status(500).json({ message: 'Server error deleting task' });
  }
};

exports.getAllTasksAdmin = async (req, res) => {
  try {
    const redisClient = getRedisClient();
    const cacheKey = 'tasks:admin:all';

    if (redisClient) {
      const cachedTasks = await redisClient.get(cacheKey);
      if (cachedTasks) {
        logger.info('Cache hit for admin all tasks');
        return res.json(JSON.parse(cachedTasks));
      }
    }

    const tasks = await Task.find();
    
    if (redisClient) {
      await redisClient.setEx(cacheKey, 600, JSON.stringify(tasks)); // cache for 10 minutes
      logger.info('Cache miss for admin all tasks. Data cached.');
    }

    res.json(tasks);
  } catch (error) {
    logger.error(`Admin get tasks error: ${error.message}`);
    res.status(500).json({ message: 'Server error fetching all tasks' });
  }
};
