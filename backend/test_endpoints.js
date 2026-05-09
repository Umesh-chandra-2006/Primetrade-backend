const axios = require('axios');

const API_URL = 'http://localhost:3000/api/v1';

async function testAll() {
  console.log('--- STARTING API TESTS ---\n');
  try {
    // 1. Register User
    console.log('1. Registering normal user...');
    const userRes = await axios.post(`${API_URL}/auth/register`, {
      username: 'testuser',
      password: 'password123',
      role: 'user'
    });
    console.log('User registered:', userRes.data);

    // 2. Login User
    console.log('\n2. Logging in normal user...');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      username: 'testuser',
      password: 'password123'
    });
    const userToken = loginRes.data.token;
    console.log('Login successful, got token');

    const authConfig = { headers: { Authorization: `Bearer ${userToken}` } };

    // 3. Create Task
    console.log('\n3. Creating a task...');
    const taskRes = await axios.post(`${API_URL}/tasks`, {
      title: 'Test Task 1',
      description: 'This is a test description',
      priority: 'high'
    }, authConfig);
    const taskId = taskRes.data.id;
    console.log('Task created:', taskRes.data);

    // 4. Get Tasks
    console.log('\n4. Fetching all tasks for user...');
    const tasksRes = await axios.get(`${API_URL}/tasks`, authConfig);
    console.log('User tasks:', tasksRes.data);

    // 5. Update Task
    console.log('\n5. Updating task status...');
    const updateRes = await axios.put(`${API_URL}/tasks/${taskId}`, {
      status: 'completed'
    }, authConfig);
    console.log('Task updated:', updateRes.data);

    // 6. Register Admin
    console.log('\n6. Registering admin user...');
    await axios.post(`${API_URL}/auth/register`, {
      username: 'adminuser',
      password: 'password123',
      role: 'admin'
    });
    console.log('Admin registered');

    // 7. Login Admin
    console.log('\n7. Logging in admin user...');
    const adminLoginRes = await axios.post(`${API_URL}/auth/login`, {
      username: 'adminuser',
      password: 'password123'
    });
    const adminToken = adminLoginRes.data.token;
    const adminConfig = { headers: { Authorization: `Bearer ${adminToken}` } };
    console.log('Admin login successful');

    // 8. Admin Get All Tasks
    console.log('\n8. Admin fetching all system tasks...');
    const adminTasksRes = await axios.get(`${API_URL}/tasks/admin/all`, adminConfig);
    console.log('All system tasks:', adminTasksRes.data);

    // 9. Delete Task
    console.log('\n9. Deleting task as normal user...');
    const deleteRes = await axios.delete(`${API_URL}/tasks/${taskId}`, authConfig);
    console.log('Delete response:', deleteRes.data);

    console.log('\n--- ALL TESTS PASSED SUCCESSFULLY ---');
  } catch (error) {
    console.error('\n!!! TEST FAILED !!!');
    console.error(error.response ? error.response.data : error.message);
  }
}

testAll();
