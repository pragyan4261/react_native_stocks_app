// src/components/AddToWatchlistModal.js
import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TextInput, FlatList, Pressable, Platform } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getLists, createList, addToList } from '@/store/watchlists';

export default function AddToWatchlistModal({ visible, onClose, symbol }) {
  const { colors, dark } = useTheme();

  const [lists, setLists] = useState([]);
  const [newName, setNewName] = useState('');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (visible) { setSelected(null); setNewName(''); refresh(); } }, [visible]);
  async function refresh() { setLists(await getLists()); }

  const canAdd = !!selected || newName.trim().length > 0;

  async function onCreate() {
    const name = newName.trim();
    if (!name) return;
    setBusy(true);
    try {
      await createList(name);
      setSelected(name);
      setNewName('');
      await refresh();
    } finally { setBusy(false); }
  }

  async function onAdd() {
    if (!canAdd || busy) return;
    setBusy(true);
    try {
      const listName = selected || newName.trim();
      if (!lists.find(l => l.name === listName)) {
        await createList(listName);
      }
      await addToList(listName, symbol);
      onClose(true);
    } finally { setBusy(false); }
  }

  if (!visible) return null;

  const cardBg = colors.card;
  const border = colors.border;
  const muted = colors.notification;
  const text = colors.text;
  const primary = '#0a84ff';

  return (
    <Modal visible animationType="fade" transparent>
      {/* Backdrop */}
      <Pressable
        onPress={() => onClose(false)}
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.45)',
          justifyContent: 'flex-end',
        }}
      >
        {/* Bottom sheet */}
        <Pressable
          onPress={() => {}}
          style={{
            backgroundColor: cardBg,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingBottom: 16 + (Platform.OS === 'ios' ? 8 : 0),
            paddingHorizontal: 16,
            paddingTop: 10,
            shadowColor: '#000',
            shadowOpacity: 0.25,
            shadowRadius: 12,
            elevation: 8,
          }}
        >
          {/* Grab handle + title row */}
          <View style={{ alignItems: 'center' }}>
            <View style={{
              width: 42, height: 5, borderRadius: 3,
              backgroundColor: dark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.14)',
              marginBottom: 8
            }}/>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ flex: 1, fontSize: 18, fontWeight: '800', color: text }}>
              Add to Watchlist
            </Text>
            <Pressable onPress={() => onClose(false)} hitSlop={10}>
              <Ionicons name="close" size={22} color={muted} />
            </Pressable>
          </View>

          {/* Create new */}
          <View style={{
            borderWidth: 1, borderColor: border, borderRadius: 14,
            padding: 12, marginTop: 4
          }}>
            <Text style={{ color: muted, fontWeight: '700' }}>Create new</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="New list name"
                placeholderTextColor={dark ? '#9aa4b2' : '#6b7280'}
                style={{
                  flex: 1,
                  borderWidth: 1,
                  borderColor: border,
                  borderRadius: 10,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  color: text,
                  backgroundColor: dark ? '#0f1115' : '#fff',
                }}
                selectionColor={primary}
                cursorColor={primary}
                returnKeyType="done"
                onSubmitEditing={onCreate}
              />
              <Pressable
                onPress={onCreate}
                disabled={!newName.trim() || busy}
                style={{
                  backgroundColor: !newName.trim() || busy ? (dark ? '#1f2937' : '#cbd5e1') : primary,
                  paddingHorizontal: 14,
                  justifyContent: 'center',
                  borderRadius: 10,
                }}
              >
                <Text style={{ color: !newName.trim() || busy ? (dark ? '#9aa4b2' : '#fff') : '#fff', fontWeight: '700' }}>
                  Create
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Existing lists */}
          <Text style={{ marginTop: 14, marginBottom: 8, color: muted, fontWeight: '700' }}>
            Or select existing
          </Text>
          <View style={{
            borderWidth: 1, borderColor: border, borderRadius: 14, paddingVertical: 6,
            maxHeight: 260
          }}>
            <FlatList
              data={lists}
              keyExtractor={(i) => i.name}
              renderItem={({ item }) => {
                const isSelected = selected === item.name;
                return (
                  <Pressable
                    onPress={() => setSelected(item.name)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: 12,
                      paddingVertical: 10,
                      gap: 10,
                    }}
                  >
                    <View style={{
                      width: 20, height: 20, borderRadius: 10,
                      borderWidth: 2, borderColor: isSelected ? primary : border,
                      alignItems: 'center', justifyContent: 'center'
                    }}>
                      {isSelected ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: primary }}/> : null}
                    </View>
                    <Text style={{ color: text, fontWeight: isSelected ? '800' : '500', flex: 1 }}>
                      {item.name}
                    </Text>
                    <View style={{
                      paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8,
                      backgroundColor: dark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'
                    }}>
                      <Text style={{ color: muted, fontSize: 12 }}>{item.symbols.length} items</Text>
                    </View>
                  </Pressable>
                );
              }}
              ListEmptyComponent={
                <Text style={{ color: muted, textAlign: 'center', paddingVertical: 12 }}>
                  No lists yet
                </Text>
              }
            />
          </View>

          {/* Actions */}
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 14 }}>
            <Pressable onPress={() => onClose(false)} style={{ paddingVertical: 10, paddingHorizontal: 14 }}>
              <Text style={{ color: muted, fontWeight: '700' }}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={onAdd}
              disabled={!canAdd || busy}
              style={{
                backgroundColor: !canAdd || busy ? (dark ? '#1f2937' : '#cbd5e1') : primary,
                paddingHorizontal: 18,
                paddingVertical: 12,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: !canAdd || busy ? (dark ? '#9aa4b2' : '#fff') : '#fff', fontWeight: '800' }}>
                Add
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
