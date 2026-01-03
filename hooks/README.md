# Hooks

Placez vos hooks React personnalisés ici.

## Exemples de hooks utiles

### useTheme
```typescript
import { useColorScheme } from 'react-native';
import { COLORS } from '../constants/theme';

export function useTheme() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  return {
    isDark,
    colors: isDark ? COLORS_DARK : COLORS,
  };
}
```

### useKeyboard
```typescript
import { useEffect, useState } from 'react';
import { Keyboard } from 'react-native';

export function useKeyboard() {
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return isKeyboardVisible;
}
```

### useAsyncStorage
```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect } from 'react';

export function useAsyncStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  useEffect(() => {
    AsyncStorage.getItem(key).then((value) => {
      if (value) setStoredValue(JSON.parse(value));
    });
  }, [key]);

  const setValue = async (value: T) => {
    setStoredValue(value);
    await AsyncStorage.setItem(key, JSON.stringify(value));
  };

  return [storedValue, setValue] as const;
}
```
