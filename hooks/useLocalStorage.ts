// FIX: Import `React` to make the namespace available for types.
import React, { useState, useEffect } from 'react';

export function useLocalStorage<T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      if (item === null) {
        return initialValue;
      }
      
      const parsed = JSON.parse(item);

      // Basic validation: if initial value is an array, ensure the stored value is too.
      // This prevents crashes from malformed data in localStorage (e.g. ".map is not a function").
      if (Array.isArray(initialValue) && !Array.isArray(parsed)) {
        console.warn(`Data for key "${key}" in localStorage is not an array, falling back to initial value.`);
        return initialValue;
      }

      return parsed;

    } catch (error) {
      console.error(`Error parsing JSON from localStorage for key "${key}":`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      // The functional update form `setState(prevState => ...)` is handled by React's `useState`.
      // We just need to store the resulting state value.
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`Error saving to localStorage for key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}