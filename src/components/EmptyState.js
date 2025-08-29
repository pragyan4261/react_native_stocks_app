import React from 'react';
import { View, Text } from 'react-native';
export default function EmptyState({ title='Nothing here yet', subtitle='Start adding items to see them here.' }) {
  return (
    <View style={{ flex:1, alignItems:'center', justifyContent:'center', padding:24 }}>
      <Text style={{ fontSize:18, fontWeight:'600' }}>{title}</Text>
      <Text style={{ marginTop:8, color:'#666', textAlign:'center' }}>{subtitle}</Text>
    </View>
  );
}
