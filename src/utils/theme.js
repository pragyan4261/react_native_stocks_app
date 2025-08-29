// import React, { createContext, useContext, useState, useEffect } from 'react';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const ThemeContext = createContext({ isDark: false, toggle: () => {} });

// export function ThemeProvider({ children }) {
//   const [isDark, setIsDark] = useState(false);
//   useEffect(() => { AsyncStorage.getItem('theme:isDark').then(v => setIsDark(v === '1')); }, []);
//   const toggle = () => setIsDark(v => { const n = !v; AsyncStorage.setItem('theme:isDark', n ? '1' : '0'); return n; });
//   return <ThemeContext.Provider value={{ isDark, toggle }}>{children}</ThemeContext.Provider>;
// }

// export function useThemeControl() { return useContext(ThemeContext); }






// src/utils/theme.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DefaultTheme, DarkTheme } from '@react-navigation/native';

const ThemeContext = createContext({ isDark: false, toggle: () => {} });

const LightColors = {
  ...DefaultTheme.colors,
  background: '#ffffff',
  card: '#f9f9f9',
  text: '#000000',
  border: '#d0d0d0',
  primary: '#0a84ff',
  notification: '#666'
};

const DarkColors = {
  ...DarkTheme.colors,
  background: '#0d1117',  // GitHub-style dark
  card: '#161b22c0',        // subtle dark card
  text: '#f1f5f9',
  border: '#30363d',
  primary: '#58a6ff',
  notification: '#9ca3af'
};

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);
  useEffect(() => { AsyncStorage.getItem('theme:isDark').then(v => setIsDark(v === '1')); }, []);
  const toggle = () => setIsDark(v => { const n = !v; AsyncStorage.setItem('theme:isDark', n ? '1' : '0'); return n; });
  return <ThemeContext.Provider value={{ isDark, toggle }}>{children}</ThemeContext.Provider>;
}

export function useThemeControl() { return useContext(ThemeContext); }
export const Themes = { LightColors, DarkColors };
