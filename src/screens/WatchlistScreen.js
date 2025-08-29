import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import EmptyState from "@/components/EmptyState";
import { getLists, createList, deleteList } from "@/store/watchlists";
import { useNavigation, useTheme } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";

export default function WatchlistScreen() {
  const nav = useNavigation();
  const [lists, setLists] = useState([]);
  const [name, setName] = useState("");
  const { colors, dark } = useTheme();

  async function refresh() {
    setLists(await getLists());
  }
  useEffect(() => {
    const unsub = nav.addListener("focus", refresh);
    return unsub;
  }, [nav]);

  const confirmDelete = (wlName) => {
    Alert.alert(
      "Delete watchlist",
      `Are you sure you want to delete “${wlName}”?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteList(wlName);
            refresh();
          },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: colors.background }}>
      <Text style={{ fontSize: 22, fontWeight: "800", color: colors.text }}>
        Watchlists
      </Text>

      <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="New list name"
          placeholderTextColor={dark ? "#9ca3af" : "#6b7280"}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 10,
            padding: 10,
            color: colors.text,
            backgroundColor: colors.card,
          }}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
        />
        <Pressable
          onPress={async () => {
            if (!name.trim()) return;
            await createList(name.trim());
            setName("");
            refresh();
          }}
          style={{
            backgroundColor: colors.primary,
            paddingHorizontal: 14,
            justifyContent: "center",
            borderRadius: 8,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "700" }}>Create</Text>
        </Pressable>
      </View>

      <FlatList
        data={lists}
        keyExtractor={(i) => i.name}
        ItemSeparatorComponent={() => (
          <View style={{ height: 1, backgroundColor: colors.border }} />
        )}
        renderItem={({ item }) => (
          <View
            style={{
              paddingVertical: 14,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: colors.card,
              marginTop: 15,
              borderRadius: 10,
              paddingHorizontal: 12,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.12,
              shadowRadius: 5,
              elevation: 2,
              borderColor: colors.border,
              borderWidth: 1,
            }}
          >
            <Pressable
              onPress={() =>
                nav.navigate("WatchlistDetail", { name: item.name })
              }
              style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.6 : 1 })}
            >
              <Text
                style={{ fontSize: 16, fontWeight: "600", color: colors.text }}
              >
                {item.name}
              </Text>
              <Text style={{ color: colors.notification }}>
                {item.symbols.length} items
              </Text>
            </Pressable>

            <Pressable
              onPress={() => confirmDelete(item.name)}
              hitSlop={10}
              style={{ paddingHorizontal: 8, paddingVertical: 4 }}
            >
              <Ionicons name="trash-outline" size={20} color="#ef4444" />
            </Pressable>
          </View>
        )}
        ListEmptyComponent={
          <EmptyState
            title="No watchlists yet"
            subtitle="Create one to start tracking stocks."
          />
        }
      />
    </View>
  );
}
