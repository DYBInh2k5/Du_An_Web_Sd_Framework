const axios = require('axios');

const baseURL = 'http://localhost:5000/api';

async function testAPI() {
  try {
    console.log('🧪 Testing Student Management API...\n');

    // Test 1: Health check
    console.log('1. Health Check:');
    const health = await axios.get('http://localhost:5000');
    console.log('✅', health.data.message);
    console.log('📋 Endpoints:', health.data.endpoints);

    // Test 2: Register admin user
    console.log('\n2. Register Admin User:');
    try {
      const registerResponse = await axios.post(`${baseURL}/auth/register`, {
        name: 'Admin Test',
        email: 'admin@test.com',
        password: 'Admin123',
        role: 'admin'
      });
      console.log('✅ Admin registered successfully');
      console.log('👤 User:', registerResponse.data.user.name, '-', registerResponse.data.user.role);
      
      const token = registerResponse.data.token;
      
      // Test 3: Create student
      console.log('\n3. Create Student:');
      const studentData = {
        name: 'Nguyễn Test',
        email: 'test@student.com',
        phone: '0901234567',
        major: 'Công nghệ thông tin',
        year: 3,
        gpa: 3.5,
        gender: 'Nam'
      };
      
      const createStudent = await axios.post(`${baseURL}/students`, studentData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Student created successfully');
      console.log('🎓 Student:', createStudent.data.data.name, '-', createStudent.data.data.major);
      
      const studentId = createStudent.data.data._id;
      
      // Test 4: Get all students
      console.log('\n4. Get All Students:');
      const getStudents = await axios.get(`${baseURL}/students`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Retrieved students successfully');
      console.log('📊 Total students:', getStudents.data.count);
      
      // Test 5: Get single student
      console.log('\n5. Get Single Student:');
      const getStudent = await axios.get(`${baseURL}/students/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Retrieved student details');
      console.log('👤 Student details:', getStudent.data.data.name, '- GPA:', getStudent.data.data.gpa);
      
      // Test 6: Update student
      console.log('\n6. Update Student:');
      const updateStudent = await axios.put(`${baseURL}/students/${studentId}`, {
        gpa: 3.8
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Student updated successfully');
      console.log('📈 New GPA:', updateStudent.data.data.gpa);
      
      console.log('\n🎉 All tests passed! API is working correctly.');
      
    } catch (error) {
      if (error.response?.data?.message === 'Email đã được sử dụng') {
        console.log('ℹ️  Admin user already exists, trying to login...');
        
        // Login instead
        const loginResponse = await axios.post(`${baseURL}/auth/login`, {
          email: 'admin@test.com',
          password: 'Admin123'
        });
        console.log('✅ Admin logged in successfully');
        
        const token = loginResponse.data.token;
        
        // Get students
        const getStudents = await axios.get(`${baseURL}/students`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Retrieved students successfully');
        console.log('📊 Total students:', getStudents.data.count);
        
        console.log('\n🎉 API is working correctly!');
      } else {
        throw error;
      }
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data?.message || error.message);
    if (error.response?.data) {
      console.error('📋 Error details:', error.response.data);
    }
  }
}

// Run tests
testAPI();