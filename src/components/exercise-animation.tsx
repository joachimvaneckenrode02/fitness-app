import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, Text } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';

import { buildShapes, phase, type AnimDef } from '@/animation/figure';
import { useColors } from '@/lib/theme';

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
  const Colors = useColors();
  const [animated, setAnimated] = useState(still);
  // Wie in de toestelinstellingen 'Minder beweging' kiest, krijgt een stilstaand beeld en start zelf.
  const [reduceMotion, setReduceMotion] = useState(false);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((on) => active && setReduceMotion(on))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  const paused = playing && reduceMotion && !started;
  const running = playing && !paused;
  const t = running ? animated : still;

  useEffect(() => {
    if (!running) return;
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
  }, [anim, running]);

  const c = Colors.figure;
  return (
    <Pressable
      disabled={!paused}
      onPress={() => setStarted(true)}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.08,
        backgroundColor: Colors.card,
      }}
      accessible
      accessibilityRole={paused ? 'button' : 'image'}
      accessibilityLabel={
        paused
          ? 'Voorbeeld van de oefening. Tik om af te spelen'
          : 'Bewegend voorbeeld van de oefening'
      }>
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
      {paused && (
        <Text
          style={{
            position: 'absolute',
            bottom: 8,
            alignSelf: 'center',
            color: Colors.accent,
            fontSize: 15,
            fontWeight: '700',
          }}>
          ▶ Tik om af te spelen
        </Text>
      )}
    </Pressable>
  );
}
