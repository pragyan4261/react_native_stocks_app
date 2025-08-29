import 'dotenv/config';

export default {
  expo: {
    name: 'StocksApp',
    slug: 'stocks-app',
    scheme: 'stocksapp',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    splash: { image: './assets/splash.png', resizeMode: 'contain' },
    android: { package: 'com.yourname.stocksapp' },
    web: { bundler: 'metro' },
    extra: { alphaVantageKey: process.env.ALPHA_VANTAGE_KEY }
  }
};
