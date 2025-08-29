import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useRoute, useNavigation, useTheme } from "@react-navigation/native";
import { getList, removeFromList } from "@/store/watchlists";
import { getDaily } from "@/api/alphaVantage";
import { useMarketData } from "@/context/MarketDataContext";
import StockCard from "@/components/StockCard";

export default function WatchlistDetailScreen() {
  const { name } = useRoute().params || {};
  const nav = useNavigation();
  const { colors, dark } = useTheme();
  const { symbolData } = useMarketData();

  const [list, setList] = useState({ name, symbols: [] });
  const [fallbacks, setFallbacks] = useState({}); 

  async function refresh() {
    const l = await getList(name);
    setList(l || { name, symbols: [] });
  }
  useEffect(() => {
    refresh();
  }, [name]);

  useEffect(() => {
    let alive = true;

    (async () => {
      const missing = (list.symbols || []).filter((s) => !symbolData[s]);
      if (missing.length === 0) return;

      setFallbacks((prev) => ({
        ...prev,
        ...Object.fromEntries(
          missing.map((s) => [
            s,
            prev[s] || { price: undefined, change_percentage: undefined },
          ])
        ),
      }));

      for (const sym of missing) {
        if (!alive) break;

        // helper to fetch + compute % change
        const fetchOnce = async () => {
          const ts = await getDaily(sym);
          const series = ts?.["Time Series (Daily)"] || {};
          const dates = Object.keys(series).sort();
          const last = dates.length
            ? Number(series[dates[dates.length - 1]]["4. close"])
            : undefined;
          const prev =
            dates.length > 1
              ? Number(series[dates[dates.length - 2]]["4. close"])
              : last;
          let pct;
          if (last && prev)
            pct = (((last - prev) / prev) * 100).toFixed(4) + "%";
          return { price: last, change_percentage: pct };
        };

        try {
          let data = await fetchOnce();
          if (!data.price) {
            await new Promise((r) => setTimeout(r, 1500));
            data = await fetchOnce();
          }

          if (alive) {
            setFallbacks((prev) => ({ ...prev, [sym]: data }));
          }
        } catch {
          
        }

        await new Promise((r) => setTimeout(r, 1200));
      }
    })();

    return () => {
      alive = false;
    };
  }, [list.symbols, symbolData]);

  const dataFor = (sym) => symbolData[sym] || fallbacks[sym] || {};

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: colors.background }}>
      <Text
        style={{
          fontSize: 20,
          fontWeight: "800",
          color: colors.text,
          marginBottom: 12,
        }}
      >
        {name}
      </Text>

      <FlatList
        data={list.symbols}
        numColumns={2}
        keyExtractor={(s) => s}
        renderItem={({ item: sym }) => {
          const d = dataFor(sym);
          return (
            <View
              style={{
                flex: 1,
                margin: 6,
                backgroundColor: colors.card,
                borderRadius: 12,
                padding: 8,
                borderWidth: 1,
                borderColor: colors.border,
                shadowColor: dark ? "#3fff05ff" : "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.5,
                shadowRadius: 4,
                elevation: 5,
              }}
            >
              <StockCard
                item={{
                  ticker: sym,
                  price: d?.price,
                  change_percentage: d?.change_percentage,
                }}
                onPress={() => nav.navigate("Product", { symbol: sym })}
              />
              <Pressable
                onPress={async () => {
                  await removeFromList(name, sym);
                  refresh();
                }}
                style={{ marginTop: 6, alignSelf: "flex-start" }}
              >
                <Text style={{ color: "#f87171", fontWeight: "700" }}>
                  Remove
                </Text>
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text
            style={{ color: colors.text, textAlign: "center", marginTop: 32 }}
          >
            No stocks in this watchlist yet.
          </Text>
        }
      />
    </View>
  );
}
