import React from "react";
import { Text, Pressable } from "react-native";
import { useTheme } from "@react-navigation/native";

export default function StockCard({ item, onPress, onRemove }) {
  const { colors } = useTheme();
  const isGainer = (item?.change_percentage || "").startsWith("+");

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        margin: 6,
        padding: 14,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        opacity: pressed ? 0.9 : 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
      })}
    >
      <Text style={{ fontWeight: "700", fontSize: 16, color: colors.text }}>
        {item?.ticker || item?.symbol}
      </Text>

      {item?.price != null && (
        <Text style={{ color: "#ef4444", marginTop: 6 }}>$ {item.price}</Text>
      )}

      {item?.change_percentage && (
        <Text
          style={{
            fontWeight: "700",
            fontSize: 14,
            color: isGainer ? "#4ade80" : "#f87171",
            backgroundColor: isGainer
              ? "rgba(74,222,128,0.12)"
              : "rgba(248,113,113,0.12)",
            paddingHorizontal: 4,
            paddingVertical: 2,
            borderRadius: 6,
            alignSelf: "flex-start",
            marginTop: 4,
          }}
        >
          {item.change_percentage}
        </Text>
      )}

      {typeof onRemove === "function" && (
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          hitSlop={10}
          style={{ marginTop: 10, alignSelf: "flex-start" }}
        >
          <Text style={{ color: "#ef4444", fontWeight: "700" }}>Remove</Text>
        </Pressable>
      )}
    </Pressable>
  );
}
