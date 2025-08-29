import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

export default function ErrorState({ title = 'Something went wrong', message }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex:1, justifyContent:'center', alignItems:'center', padding:20, backgroundColor: colors.background }}>
      <Ionicons name="alert-circle" size={40} color={colors.notification} />
      <Text style={{ marginTop:10, fontSize:18, fontWeight:'800', color: colors.text }}>{title}</Text>
      {!!message && <Text style={{ marginTop:6, color: colors.notification, textAlign:'center' }}>{String(message)}</Text>}
    </View>
  );
}
