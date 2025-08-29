import React, { useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useRoute, useNavigation, useTheme } from "@react-navigation/native";
import StockCard from "@/components/StockCard";

const PAGE_SIZE = 10;

export default function ViewAllScreen() {
  const { params } = useRoute();
  const nav = useNavigation();
  const { colors } = useTheme();

  const title = params?.title ?? "View All";
  const items = params?.items ?? [];

  const [count, setCount] = useState(Math.min(PAGE_SIZE, items.length));
  const [loadingMore, setLoadingMore] = useState(false);

  const shown = useMemo(() => items.slice(0, count), [items, count]);
  const hasMore = count < items.length;
  const remaining = Math.max(items.length - count, 0);

  const loadMore = useCallback(() => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    // simulate async/lazy loading (keeps UI smooth even if items already in memory)
    setTimeout(() => {
      setCount((c) => Math.min(c + PAGE_SIZE, items.length));
      setLoadingMore(false);
    }, 350);
  }, [hasMore, loadingMore, items.length]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        ListHeaderComponent={
          <Text
            style={{
              fontSize: 20,
              fontWeight: "800",
              padding: 16,
              color: colors.text,
            }}
          >
            {title}
          </Text>
        }
        data={shown}
        numColumns={2}
        keyExtractor={(it, idx) => it.ticker || it.symbol || String(idx)}
        renderItem={({ item }) => (
          <StockCard
            item={item}
            onPress={() =>
              nav.navigate("Product", { symbol: item.ticker || item.symbol })
            }
          />
        )}
        // Lazy auto-load when user scrolls near bottom
        onEndReached={() => {
          // still keep explicit "View More" — this is just a convenience
          if (hasMore && !loadingMore) loadMore();
        }}
        onEndReachedThreshold={0.2}
        // Footer with "View More" button and spinner
        ListFooterComponent={
          hasMore ? (
            <View style={{ padding: 16, alignItems: "center" }}>
              {loadingMore ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <Pressable
                  onPress={loadMore}
                  style={({ pressed }) => ({
                    paddingVertical: 12,
                    paddingHorizontal: 18,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: pressed ? colors.border : colors.card,
                  })}
                >
                  <Text style={{ color: colors.text, fontWeight: "700" }}>
                    View more ({Math.min(PAGE_SIZE, remaining)} of {remaining}{" "}
                    left)
                  </Text>
                </Pressable>
              )}
            </View>
          ) : (
            <View style={{ height: 24 }} />
          )
        }
      />
    </View>
  );
}
