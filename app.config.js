import "dotenv/config";

export default {
  expo: {
    name: "StocksApp",
    slug: "stocks-app",
    scheme: "stocksapp",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    android: {
      package: "com.yourname.stocksapp",
      splash: {
        image: "./assets/splash.png",
        resizeMode: "contain",
        backgroundColor: "#0d1117",
      },
    },
    web: { bundler: "metro" },
    extra: {
      alphaVantageKey: process.env.ALPHA_VANTAGE_KEY,
      eas: {
        projectId: "644ce34b-7800-44ca-9237-f1a8b97fde3c",
      },
    },
  },
};
