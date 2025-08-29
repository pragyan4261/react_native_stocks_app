import AsyncStorage from '@react-native-async-storage/async-storage';
const KEY = 'watchlists:v1';

async function readAll() { const raw = await AsyncStorage.getItem(KEY); if (!raw) return []; try { return JSON.parse(raw); } catch { return []; } }
async function writeAll(data) { await AsyncStorage.setItem(KEY, JSON.stringify(data)); }

export async function getLists() { return readAll(); }
export async function getList(name) { const lists = await readAll(); return lists.find(l => l.name === name) || { name, symbols: [] }; }
export async function createList(name) { const lists = await readAll(); if (lists.find(l => l.name === name)) return; lists.push({ name, symbols: [] }); await writeAll(lists); }
export async function addToList(name, symbol) { const lists = await readAll(); const idx = lists.findIndex(l => l.name === name); if (idx === -1) lists.push({ name, symbols: [symbol] }); else if (!lists[idx].symbols.includes(symbol)) lists[idx].symbols.push(symbol); await writeAll(lists); }
export async function removeFromList(name, symbol) { const lists = await readAll(); const idx = lists.findIndex(l => l.name === name); if (idx === -1) return; lists[idx].symbols = lists[idx].symbols.filter(s => s !== symbol); await writeAll(lists); }
export async function isInAnyList(symbol) { const lists = await readAll(); return lists.some(l => l.symbols.includes(symbol)); }
export async function deleteList(name) {
  const raw = (await AsyncStorage.getItem(KEY)) || '[]';
  const arr = JSON.parse(raw);
  const next = arr.filter((l) => l.name !== name);
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
}
export async function removeFromAllLists(symbol) {
  const raw = (await AsyncStorage.getItem(KEY)) || '[]';
  const arr = JSON.parse(raw);
  let changed = false;

  const next = arr.map(list => {
    const before = list.symbols.length;
    list.symbols = (list.symbols || []).filter(s => s !== symbol);
    if (list.symbols.length !== before) changed = true;
    return list;
  });

  if (changed) {
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  }
  return changed;
}