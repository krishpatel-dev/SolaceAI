import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

export type OrbState = 'idle' | 'speaking' | 'listening' | 'breathing' | 'happy' | 'thinking';

interface AnimatedOrbProps {
  size?: number;
  state?: OrbState;
  style?: ViewStyle;
}

export function AnimatedOrb({ size = 120, state = 'idle', style }: AnimatedOrbProps) {
  const scale = useSharedValue(1);
  const outerGlow = useSharedValue(0.4);
  const rotation = useSharedValue(0);

  useEffect(() => {
    cancelAnimation(scale);
    cancelAnimation(outerGlow);
    cancelAnimation(rotation);

    switch (state) {
      case 'idle':
        scale.value = withRepeat(
          withSequence(
            withTiming(1.05, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
            withTiming(0.96, { duration: 2400, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          true
        );
        outerGlow.value = withRepeat(
          withSequence(
            withTiming(0.65, { duration: 2400 }),
            withTiming(0.3, { duration: 2400 })
          ),
          -1,
          true
        );
        break;

      case 'speaking':
        scale.value = withRepeat(
          withSequence(
            withTiming(1.1, { duration: 320 }),
            withTiming(0.96, { duration: 320 }),
            withTiming(1.06, { duration: 260 }),
            withTiming(1, { duration: 320 })
          ),
          -1,
          false
        );
        outerGlow.value = withRepeat(
          withSequence(
            withTiming(0.85, { duration: 320 }),
            withTiming(0.45, { duration: 320 })
          ),
          -1,
          true
        );
        break;

      case 'listening':
        scale.value = withRepeat(
          withSequence(
            withTiming(1.05, { duration: 600 }),
            withTiming(0.97, { duration: 600 })
          ),
          -1,
          true
        );
        outerGlow.value = withRepeat(
          withSequence(
            withTiming(0.8, { duration: 600 }),
            withTiming(0.4, { duration: 600 })
          ),
          -1,
          true
        );
        break;

      case 'breathing':
        scale.value = withRepeat(
          withSequence(
            withTiming(1.22, { duration: 4000, easing: Easing.inOut(Easing.cubic) }),
            withTiming(0.86, { duration: 6000, easing: Easing.inOut(Easing.cubic) })
          ),
          -1,
          true
        );
        outerGlow.value = withRepeat(
          withSequence(
            withTiming(0.95, { duration: 4000 }),
            withTiming(0.25, { duration: 6000 })
          ),
          -1,
          true
        );
        break;

      case 'happy':
        scale.value = withRepeat(
          withSequence(
            withTiming(1.14, { duration: 240 }),
            withTiming(0.96, { duration: 240 }),
            withTiming(1.1, { duration: 200 }),
            withTiming(1, { duration: 360 })
          ),
          3,
          false
        );
        outerGlow.value = withTiming(0.9, { duration: 500 });
        break;

      case 'thinking':
        rotation.value = withRepeat(
          withTiming(360, { duration: 3000, easing: Easing.linear }),
          -1,
          false
        );
        scale.value = withRepeat(
          withSequence(
            withTiming(1.03, { duration: 1200 }),
            withTiming(0.97, { duration: 1200 })
          ),
          -1,
          true
        );
        break;
    }
  }, [state]);

  const orbStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: outerGlow.value,
    transform: [{ scale: scale.value * 1.3 }],
  }));

  const outerRingStyle = useAnimatedStyle(() => ({
    opacity: outerGlow.value * 0.45,
    transform: [{ scale: scale.value * 1.55 }],
  }));

  // Cute face element when size is big enough
  const showFace = size >= 48;
  const eyeSize = Math.max(3, size * 0.07);
  const eyeDistance = size * 0.16;

  return (
    <View style={[styles.container, { width: size * 1.7, height: size * 1.7 }, style]}>
      {/* Outer halo ring */}
      <Animated.View
        style={[
          styles.ring,
          outerRingStyle,
          {
            width: size * 1.5,
            height: size * 1.5,
            borderRadius: size * 0.75,
            borderWidth: 1.5,
            borderColor: 'rgba(255, 140, 102, 0.35)',
          },
        ]}
      />

      {/* Inner warm glow */}
      <Animated.View
        style={[
          styles.glow,
          glowStyle,
          {
            width: size * 1.25,
            height: size * 1.25,
            borderRadius: size * 0.625,
            backgroundColor: 'rgba(255, 184, 77, 0.3)',
          },
        ]}
      />

      {/* Core Orb */}
      <Animated.View
        style={[
          orbStyle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            overflow: 'hidden',
            shadowColor: '#FF7243',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.35,
            shadowRadius: 14,
            elevation: 8,
          },
        ]}
      >
        <LinearGradient
          colors={['#FFE494', '#FF9F68', '#FF6B8B', '#B76BFF']}
          start={{ x: 0.1, y: 0.05 }}
          end={{ x: 0.9, y: 0.95 }}
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          {/* Soft glossy shine */}
          <View
            style={[
              styles.shine,
              {
                width: size * 0.32,
                height: size * 0.22,
                top: size * 0.09,
                left: size * 0.14,
              },
            ]}
          />

          {/* Adorable Companion Eyes */}
          {showFace && (
            <View style={[styles.faceContainer, { marginTop: size * 0.04 }]}>
              <View
                style={[
                  styles.eye,
                  {
                    width: eyeSize,
                    height: eyeSize * (state === 'breathing' ? 0.4 : 1.3),
                    borderRadius: eyeSize / 2,
                    marginRight: eyeDistance,
                  },
                ]}
              />
              <View
                style={[
                  styles.eye,
                  {
                    width: eyeSize,
                    height: eyeSize * (state === 'breathing' ? 0.4 : 1.3),
                    borderRadius: eyeSize / 2,
                  },
                ]}
              />
            </View>
          )}
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
  },
  ring: {
    position: 'absolute',
  },
  shine: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.45)',
    borderRadius: 16,
  },
  faceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eye: {
    backgroundColor: '#382218',
  },
});
