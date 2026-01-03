// import React, { useState } from 'react';
// import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
// import * as SecureStore from 'expo-secure-store';
// import { authAPI } from '../../src/api/auth';
// export default function TokenDebug() {
//   const [token, setToken] = useState<string | null>(null);
//   const [testResult, setTestResult] = useState<string>('');

//   const checkToken = async () => {
//     try {
//       const storedToken = await SecureStore.getItemAsync('authToken');
//       setToken(storedToken);
//       Alert.alert(
//         'Token Check',
//         storedToken 
//           ? `Token found: ${storedToken.substring(0, 30)}...`
//           : 'No token found!'
//       );
//     } catch (error) {
//       Alert.alert('Error', 'Failed to get token');
//     }
//   };

//   const testAuthenticatedRequest = async () => {
//     try {
//       setTestResult('Testing...');
//       const response = await authAPI.me();
//       setTestResult(`✅ Success: ${response.user.name}`);
//       Alert.alert('Success', `Logged in as: ${response.user.name}`);
//     } catch (error: any) {
//       setTestResult(`❌ Error: ${error.message}`);
//       Alert.alert('Error', error.message || 'Request failed');
//     }
//   };

//   const clearToken = async () => {
//     await SecureStore.deleteItemAsync('authToken');
//     setToken(null);
//     Alert.alert('Token cleared');
//   };

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>🔐 Token Debug</Text>
      
//       <Pressable style={styles.button} onPress={checkToken}>
//         <Text style={styles.buttonText}>Check Token</Text>
//       </Pressable>

//       {token && (
//         <Text style={styles.token}>
//           Token: {token.substring(0, 40)}...
//         </Text>
//       )}

//       <Pressable style={styles.button} onPress={testAuthenticatedRequest}>
//         <Text style={styles.buttonText}>Test Auth Request</Text>
//       </Pressable>

//       {testResult && (
//         <Text style={styles.result}>{testResult}</Text>
//       )}

//       <Pressable style={[styles.button, styles.dangerButton]} onPress={clearToken}>
//         <Text style={styles.buttonText}>Clear Token</Text>
//       </Pressable>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     padding: 20,
//     backgroundColor: '#f8f9ff',
//   },
//   title: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     marginBottom: 20,
//     textAlign: 'center',
//   },
//   button: {
//     backgroundColor: '#4fb3b4',
//     padding: 15,
//     borderRadius: 10,
//     marginBottom: 10,
//   },
//   dangerButton: {
//     backgroundColor: '#ff6b6b',
//   },
//   buttonText: {
//     color: 'white',
//     textAlign: 'center',
//     fontWeight: '600',
//   },
//   token: {
//     fontSize: 12,
//     backgroundColor: '#fff',
//     padding: 10,
//     borderRadius: 5,
//     marginBottom: 10,
//     fontFamily: 'monospace',
//   },
//   result: {
//     fontSize: 14,
//     padding: 10,
//     backgroundColor: '#fff',
//     borderRadius: 5,
//     marginBottom: 10,
//   },
// });