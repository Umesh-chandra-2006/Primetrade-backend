import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [adminTasks, setAdminTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
      
      if (user.role === 'admin') {
        const adminResponse = await api.get('/tasks/admin/all');
        setAdminTasks(adminResponse.data);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks', { title, description, priority });
      setTitle('');
      setDescription('');
      setPriority('medium');
      fetchTasks();
    } catch (err) {
      setError('Failed to create task');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      setError('Failed to delete task');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/tasks/${id}`, { status: newStatus });
      fetchTasks();
    } catch (err) {
      setError('Failed to update task');
    }
  };

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-brand">TaskMaster</div>
        <div className="flex-between" style={{ gap: '1rem' }}>
          <span>Welcome, {user.username} {user.role === 'admin' && <span className="badge badge-high" style={{ marginLeft: '0.5rem' }}>Admin</span>}</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="container">
        <div className="glass-panel" style={{ marginBottom: '2rem' }}>
          <h3>Create New Task</h3>
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={handleCreateTask} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr auto', gap: '1rem', alignItems: 'start' }}>
            <input
              type="text"
              placeholder="Task Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ marginBottom: 0 }}
            />
            <input
              type="text"
              placeholder="Description (Optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ marginBottom: 0 }}
            />
            <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ marginBottom: 0 }}>
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>
            <button type="submit" style={{ width: 'auto', marginBottom: 0 }}>Add Task</button>
          </form>
        </div>

        <h3>Your Tasks</h3>
        {tasks.length === 0 ? (
          <p className="text-muted">You have no tasks yet. Create one above!</p>
        ) : (
          <div className="task-grid">
            {tasks.map(task => (
              <div key={task.id} className="task-card">
                <div className="task-header">
                  <h4 className="task-title">{task.title}</h4>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                </div>
                <p className="text-muted" style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>{task.description}</p>
                
                <div className="flex-between">
                  <select 
                    value={task.status} 
                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                    style={{ width: 'auto', marginBottom: 0, padding: '0.4rem', fontSize: '0.875rem' }}
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                  <span className={`badge badge-${task.status}`}>{task.status.replace('-', ' ')}</span>
                </div>
                
                <div className="task-actions">
                  <button onClick={() => handleDelete(task.id)} className="btn-small btn-danger">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {user.role === 'admin' && (
          <div style={{ marginTop: '4rem' }}>
            <h3 style={{ color: 'var(--primary)' }}>Admin View: All System Tasks</h3>
            <div className="task-grid">
              {adminTasks.map(task => (
                <div key={task.id} className="task-card" style={{ borderLeft: '4px solid var(--primary)' }}>
                  <div className="task-header">
                    <h4 className="task-title">{task.title}</h4>
                  </div>
                  <p className="text-muted" style={{ fontSize: '0.875rem' }}>User ID: {task.userId}</p>
                  <div className="flex-between mt-4">
                    <span className={`badge badge-${task.status}`}>{task.status.replace('-', ' ')}</span>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
