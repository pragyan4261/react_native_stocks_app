import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, TextInput } from "react-native";
import { useNavigation, useTheme } from "@react-navigation/native";
import { getTopGainersLosers, searchSymbol } from "@/api/alphaVantage";
import LoadingState from "@/components/LoadingState";
import ErrorState from "@/components/ErrorState";
import EmptyState from "@/components/EmptyState";
import StockCard from "@/components/StockCard";
import { useMarketData } from "../context/MarketDataContext";

export default function ExploreScreen() {
  const nav = useNavigation();
  const { colors, dark } = useTheme(); 
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const { upsertSymbols } = useMarketData();

  useEffect(() => {
    getTopGainersLosers()
      .then((d) => {
        setData(d);
        const pick = (x) => ({
          ticker: x.ticker || x.symbol,
          price: x.price || x.close,
          change_percentage: x.change_percentage,
        });
        const entries = [
          ...(d?.top_gainers || []).map(pick),
          ...(d?.top_losers || []).map(pick),
          ...(d?.most_actively_traded || []).map(pick),
        ];
        upsertSymbols(entries);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function onSearch(text) {
    setQ(text);
    if (text.length < 2) {
      setResults([]);
      return;
    }
    try {
      const json = await searchSymbol(text);
      const matches = json?.bestMatches || [];
      setResults(
        matches.map((m) => ({ symbol: m["1. symbol"], name: m["2. name"] }))
      );
    } catch (e) {
      console.warn("search error", e);
    }
  }

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  if (!data) return <EmptyState title="No data" />;

  const sections = [
    { key: "Top Gainers", field: "top_gainers" },
    { key: "Top Losers", field: "top_losers" },
  ];

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      ListHeaderComponent={
        <View style={{ padding: 16 }}>
          <Text style={{ fontSize: 22, fontWeight: "800", color: colors.text }}>
            Explore
          </Text>
          <TextInput
            value={q}
            onChangeText={onSearch}
            placeholder="Search symbol (e.g., AAPL)"
            placeholderTextColor={dark ? "#9ca3af" : "#6b7280"}
            style={{
              marginTop: 12,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 10,
              padding: 12,
              color: colors.text,
              backgroundColor: colors.card,
            }}
          />
          {results.length > 0 && (
            <View
              style={{
                marginTop: 8,
                backgroundColor: colors.card,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              {results.slice(0, 6).map((r) => (
                <Pressable
                  key={r.symbol}
                  onPress={() => nav.navigate("Product", { symbol: r.symbol })}
                  style={{ padding: 12 }}
                >
                  <Text style={{ fontWeight: "600", color: colors.text }}>
                    {r.symbol}
                  </Text>
                  <Text style={{ color: colors.notification }}>{r.name}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      }
      data={sections}
      keyExtractor={(s) => s.key}
      renderItem={({ item: sec }) => (
        <View style={{ paddingHorizontal: 10, marginBottom: 8 }}>
          <View
            style={{
              paddingHorizontal: 6,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{ fontSize: 18, fontWeight: "700", color: colors.text }}
            >
              {sec.key}
            </Text>
            <Pressable
              onPress={() =>
                nav.navigate("ViewAll", {
                  title: sec.key,
                  items: data[sec.field],
                })
              }
            >
              <Text style={{ color: colors.primary, fontWeight: "600" }}>
                View All
              </Text>
            </Pressable>
          </View>
          <FlatList
            data={data[sec.field].slice(0, 6)}
            numColumns={2}
            keyExtractor={(it, idx) => it.ticker || it.symbol || String(idx)}
            renderItem={({ item }) => (
              <StockCard
                item={item}
                onPress={() =>
                  nav.navigate("Product", {
                    symbol: item.ticker || item.symbol,
                  })
                }
              />
            )}
          />
        </View>
      )}
    />
  );
}
