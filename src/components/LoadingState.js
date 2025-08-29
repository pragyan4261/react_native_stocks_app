import React from 'react';
import { ActivityIndicator, View } from 'react-native';
export default function LoadingState() {
  return (
    <View style={{ flex:1, alignItems:'center', justifyContent:'center', padding:24 }}>
      <ActivityIndicator size="large" />
    </View>
  );
}
