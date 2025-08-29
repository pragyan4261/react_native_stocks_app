import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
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

function LottieSplash() {
  return (
    <View style={styles.container}>
      <LottieView
        source={require('./assets/splash.json')}
        autoPlay
        loop
        style={styles.animation}
        resizeMode="cover"
      />
    </View>
  );
}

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
    <View style={styles.root}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <NavigationContainer theme={navTheme}>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: navTheme.colors.card },
            headerTintColor: navTheme.colors.text,
            contentStyle: { backgroundColor: navTheme.colors.background },
            headerStatusBarHeight: Platform.OS === 'android' ? 0 : undefined,
          }}
        >
          <Stack.Screen
            name="Root"
            component={Tabs}
            options={{ title: 'Stocks App', headerRight: HeaderToggle }}
          />
          <Stack.Screen
            name="ViewAll"
            component={ViewAllScreen}
            options={{ title: 'View All', headerRight: HeaderToggle }}
          />
          <Stack.Screen
            name="Product"
            component={ProductScreen}
            options={{ title: 'Details', headerRight: HeaderToggle }}
          />
          <Stack.Screen
            name="WatchlistDetail"
            component={WatchlistDetailScreen}
            options={{ title: 'Watchlist', headerRight: HeaderToggle }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  );
}

export default function App() {
  const navigationRef = useRef(null);
  const [isSplashVisible, setIsSplashVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setIsSplashVisible(false), 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <ThemeProvider>
      <MarketDataProvider>
        <SafeAreaProvider>
          {/* iOS gets top inset; Android does NOT (to avoid double spacing) */}
          <SafeAreaView
            style={styles.safeRoot}
            edges={Platform.OS === 'ios' ? ['top', 'left', 'right'] : ['left', 'right']}
          >
            {isSplashVisible ? <LottieSplash /> : <AppNav ref={navigationRef} />}
          </SafeAreaView>
        </SafeAreaProvider>
      </MarketDataProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeRoot: { flex: 1 },
  container: {
    flex: 1,
    backgroundColor: '#0d1117',
    alignItems: 'center',
    justifyContent: 'center',
  },
  animation: {
    width: 220,
    height: 220,
  },
});
