# Groww Stocks — Expo (JS)

## Setup
1. `npm install`
2. Copy `.env.example` → `.env` and set `ALPHA_VANTAGE_KEY`
3. `npm run start`

## Features
- Explore: Top Gainers / Top Losers (+ View All pagination), Symbol search
- Product: overview + 60-day line chart (react-native-chart-kit), add to watchlist
- Watchlists: create/list/detail, remove items
- AsyncStorage caching + simple backoff; loading/error/empty states

## Build quick (EAS)
- `npm i -g eas-cli` then `eas build -p android --profile preview`
