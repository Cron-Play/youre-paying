import React from 'react';
import { View, Text, Animated } from 'react-native';
import Svg, { Path, G, Circle, Text as SvgText } from 'react-native-svg';
import { Users } from 'lucide-react-native';
import { useDinnerColors } from '@/constants/dinnerColors';

const WHEEL_SIZE = 280;
const WHEEL_RADIUS = WHEEL_SIZE / 2;

interface SpinWheelProps {
  people: string[];
  rotation: Animated.Value;
  colors: ReturnType<typeof useDinnerColors>;
}

function polarToCartesian(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number
): { x: number; y: number } {
  // 0° = top (12 o'clock), going clockwise
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function pieSlicePath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  // M center → L arc-start → A arc → Z back to center
  return [
    `M ${cx} ${cy}`,
    `L ${start.x.toFixed(4)} ${start.y.toFixed(4)}`,
    `A ${r} ${r} 0 ${largeArc} 1 ${end.x.toFixed(4)} ${end.y.toFixed(4)}`,
    'Z',
  ].join(' ');
}

export default function SpinWheel({ people, rotation, colors }: SpinWheelProps) {
  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  if (people.length < 2) {
    return (
      <View
        style={{
          width: WHEEL_SIZE,
          height: WHEEL_SIZE,
          borderRadius: WHEEL_RADIUS,
          backgroundColor: colors.surfaceSecondary,
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 3,
          borderColor: colors.border,
        }}
      >
        <Users size={48} color={colors.textTertiary} strokeWidth={1.5} />
        <Text
          style={{
            fontFamily: 'Nunito_600SemiBold',
            fontSize: 14,
            color: colors.textTertiary,
            textAlign: 'center',
            marginTop: 12,
            paddingHorizontal: 24,
          }}
        >
          Add at least 2 people to spin
        </Text>
      </View>
    );
  }

  const cx = WHEEL_RADIUS;
  const cy = WHEEL_RADIUS;
  const r = WHEEL_RADIUS - 2;
  const segmentAngle = 360 / people.length;

  return (
    <View style={{ alignItems: 'center' }}>
      {/* Pointer triangle pointing down into the wheel */}
      <View
        style={{
          width: 0,
          height: 0,
          borderLeftWidth: 12,
          borderRightWidth: 12,
          borderTopWidth: 22,
          borderLeftColor: 'transparent',
          borderRightColor: 'transparent',
          borderTopColor: colors.primary,
          zIndex: 10,
          marginBottom: -6,
        }}
      />
      {/* Outer ring shadow */}
      <Animated.View
        style={{
          width: WHEEL_SIZE,
          height: WHEEL_SIZE,
          borderRadius: WHEEL_RADIUS,
          transform: [{ rotate: rotateInterpolate }],
          boxShadow: '0 6px 24px rgba(249,115,22,0.28)',
        }}
      >
        <Svg width={WHEEL_SIZE} height={WHEEL_SIZE}>
          {/* Pie segments */}
          {people.map((person, i) => {
            const startAngle = segmentAngle * i;
            const endAngle = segmentAngle * (i + 1);
            const midAngle = startAngle + segmentAngle / 2;
            const color = colors.wheelColors[i % colors.wheelColors.length];
            const d = pieSlicePath(cx, cy, r, startAngle, endAngle);

            // Place text at 62% of radius along the midpoint angle
            const textR = r * 0.62;
            const textPos = polarToCartesian(cx, cy, textR, midAngle);
            const nameDisplay = person.length > 8 ? person.slice(0, 7) + '…' : person;
            const fontSize = people.length > 6 ? 9 : people.length > 4 ? 10 : 12;

            return (
              <G key={`seg-${i}`}>
                <Path d={d} fill={color} stroke="#FFFFFF" strokeWidth={2} />
                <SvgText
                  x={textPos.x}
                  y={textPos.y}
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  fontSize={fontSize}
                  fontWeight="700"
                  fill="#1A1208"
                >
                  {nameDisplay}
                </SvgText>
              </G>
            );
          })}

          {/* Outer border ring */}
          <Circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.6)"
            strokeWidth={3}
          />

          {/* Center hub */}
          <Circle cx={cx} cy={cy} r={22} fill="#FFFFFF" />
          <Circle cx={cx} cy={cy} r={18} fill={colors.primary} />
          <Circle cx={cx} cy={cy} r={10} fill="#FFFFFF" />
        </Svg>
      </Animated.View>
    </View>
  );
}
