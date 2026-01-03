#!/usr/bin/env node

/**
 * This script is used to reset the project to a blank state.
 * It moves the /app directory to /app-example and creates a new /app directory with a default root layout.
 */

const fs = require('fs');
const path = require('path');

const root = process.cwd();
const oldDirPath = path.join(root, 'app');
const newDirPath = path.join(root, 'app-example');
const newAppDirPath = path.join(root, 'app');

const indexContent = `import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" />
    </Stack>
  );
}
`;

const appIndexContent = `import { Text, View, StyleSheet } from 'react-native';

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Welcome to MindWell</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a2c5b',
  },
  text: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
});
`;

async function resetProject() {
  console.log('🔄 Resetting project...');

  if (fs.existsSync(oldDirPath)) {
    if (fs.existsSync(newDirPath)) {
      console.log('⚠️  /app-example already exists. Skipping...');
    } else {
      console.log('📁 Moving /app to /app-example...');
      fs.renameSync(oldDirPath, newDirPath);
    }
  }

  console.log('📁 Creating new /app directory...');
  fs.mkdirSync(newAppDirPath, { recursive: true });

  console.log('📝 Creating _layout.tsx...');
  fs.writeFileSync(path.join(newAppDirPath, '_layout.tsx'), indexContent);

  console.log('📝 Creating index.tsx...');
  fs.writeFileSync(path.join(newAppDirPath, 'index.tsx'), appIndexContent);

  console.log('✅ Project reset complete!');
}

resetProject();
