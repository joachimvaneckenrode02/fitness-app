import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';

import { buildShapes, phase, type AnimDef } from '@/animation/figure';
import { Colors } from '@/constants/theme';

type Props = {
  anim: AnimDef;
  size: number;
  /** Uit voor stilstaande miniaturen in lijsten. */
  playing?: boolean;
  /** Houding van een stilstaand beeld: 0 = begin, 1 = einde. */
  still?: number;
};

/** Tekent het figuur met toestel en laat het tussen begin- en eindhouding bewegen. */
export function ExerciseAnimation({ anim, size, playing = true, still = 0.5 }: Props) {
  const [animated, setAnimated] = useState(still);
  const t = playing ? animated : still;

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = 0;
    const start = Date.now();
    const tick = () => {
      const now = Date.now();
      // Ongeveer 30 beelden per seconde is vloeiend genoeg en spaart de batterij.
      if (now - last >= 33) {
        last = now;
        setAnimated(phase((now - start) / 1000, anim.period));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [anim, playing]);

  const c = Colors.figure;
  return (
    <View
      style={{ width: size, height: size, borderRadius: size * 0.08, backgroundColor: Colors.card }}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Bewegend voorbeeld van de oefening">
      <Svg width={size} height={size} viewBox="0 0 120 120">
        {buildShapes(anim, t).map((s, i) =>
          s.k === 'line' ? (
            <Line
              key={i}
              x1={s.x1}
              y1={s.y1}
              x2={s.x2}
              y2={s.y2}
              stroke={c[s.c]}
              strokeWidth={s.w}
              strokeLinecap="round"
            />
          ) : s.k === 'circle' ? (
            <Circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={c[s.c]} />
          ) : (
            <Rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={1.5} fill={c[s.c]} />
          ),
        )}
      </Svg>
    </View>
  );
}
