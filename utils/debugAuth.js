// utils/debugAuth.js
export const debugAuth = () => {
  const userType = localStorage.getItem('userType');
  const adminToken = localStorage.getItem('adminToken');
  const adminUser = localStorage.getItem('adminUser');
  
  console.log('🔍 [DEBUG] LocalStorage check:');
  console.log('- userType:', userType);
  console.log('- adminToken:', adminToken ? 'Exists' : 'Missing');
  console.log('- adminUser:', adminUser ? JSON.parse(adminUser).email : 'Missing');
  
  return {
    isAdmin: userType === 'admin' && adminToken,
    userType,
    hasToken: !!adminToken,
    user: adminUser ? JSON.parse(adminUser) : null
  };
};