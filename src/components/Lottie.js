import React, { useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import LottieView from 'lottie-react-native';

export default function LottieSplash({ onAnimationFinish }) {
  const animation = useRef(null);

  useEffect(() => {
    animation.current?.play();
  }, []);

  return (
    <View style={styles.container}>
      <LottieView
        ref={animation}
        source={require('../../assets/splash.json')} 
        autoPlay
        loop={false}
        onAnimationFinish={onAnimationFinish}
        style={{ width: 200, height: 200 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d1117', 
    alignItems: 'center',
    justifyContent: 'center',
  },
});
