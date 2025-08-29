import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import LottieView from 'lottie-react-native';
import { Ionicons } from '@expo/vector-icons';

import ExploreScreen from '@/screens/ExploreScreen';
import WatchlistScreen from '@/screens/WatchlistScreen';
import ViewAllScreen from '@/screens/ViewAllScreen';
import ProductScreen from '@/screens/ProductScreen';
import WatchlistDetailScreen from '@/screens/WatchlistDetailScreen';

import { ThemeProvider, useThemeControl } from '@/utils/theme';
import { MarketDataProvider } from '@/context/MarketDataContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          const icon = route.name === 'Explore' ? 'stats-chart' : 'bookmark';
          return <Ionicons name={icon} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Watchlist" component={WatchlistScreen} />
    </Tab.Navigator>
  );
}

function AppNav() {
  const { isDark, toggle } = useThemeControl();
  const navTheme = isDark ? DarkTheme : DefaultTheme;

  const HeaderToggle = () => (
    <Ionicons
      name={isDark ? 'sunny' : 'moon'}
      color={isDark ? '#ffd60a' : '#0a84ff'}
      size={22}
      onPress={toggle}
      accessibilityLabel="Toggle theme"
    />
  );

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: navTheme.colors.card },
          headerTintColor: navTheme.colors.text,
        }}
      >
        <Stack.Screen name="Root" component={Tabs} options={{ title: 'Stocks App', headerRight: HeaderToggle }} />
        <Stack.Screen name="ViewAll" component={ViewAllScreen} options={{ title: 'View All', headerRight: HeaderToggle }} />
        <Stack.Screen name="Product" component={ProductScreen} options={{ title: 'Details', headerRight: HeaderToggle }} />
        <Stack.Screen name="WatchlistDetail" component={WatchlistDetailScreen} options={{ title: 'Watchlist', headerRight: HeaderToggle }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  const [showLottie, setShowLottie] = useState(true);

  useEffect(() => {
    (async () => {
      try { await SplashScreen.preventAutoHideAsync(); } catch {}
      try { await SplashScreen.hideAsync(); } catch {}
      setShowLottie(true);
    })();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setShowLottie(false), 1800);
    return () => clearTimeout(t);
  }, []);

  const onAnimFinish = useCallback(() => setShowLottie(false), []);

  return (
    <ThemeProvider>
      <MarketDataProvider>
        <View style={styles.root}>
          {/* Lottie splash overlay */}
          {showLottie && (
            <>
              <StatusBar hidden />
              <View style={styles.splash}>
                <LottieView
                  source={require('./assets/splash.json')}
                  autoPlay
                  loop={false}
                  onAnimationFinish={onAnimFinish}
                  style={{ width: 240, height: 240 }}
                />
              </View>
            </>
          )}
          
          <AppNav />
        </View>
      </MarketDataProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  splash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0d1117',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
});
