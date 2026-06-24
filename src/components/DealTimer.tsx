import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { ProductItem } from '../types/sdui';
import { ProductCard } from './ProductCard';
import { useTheme } from '../engine/ThemeContext';
import { useTrackRender } from '../utils/performance';
import { MasterScrollContext } from '../engine/MasterRenderer';

interface DealTimerProps {
  block: {
    id: string;
    title: string;
    endsAt: string;
    items: ProductItem[];
  };
}

export const DealTimer: React.FC<DealTimerProps> = React.memo(({ block }) => {
  const { id, title, endsAt, items } = block;
  useTrackRender(id, 'DealTimer');

  const { theme } = useTheme();
  const scrollControl = useContext(MasterScrollContext);

  // Time remaining calculation
  const [timeLeft, setTimeLeft] = useState({ hours: '00', minutes: '00', seconds: '00', expired: false });

  useEffect(() => {
    const calculateTime = () => {
      const difference = +new Date(endsAt) - +new Date();
      if (difference <= 0) {
        setTimeLeft({ hours: '00', minutes: '00', seconds: '00', expired: true });
        return;
      }

      const hrs = Math.floor(difference / (1000 * 60 * 60));
      const mins = Math.floor((difference / 1000 / 60) % 60);
      const secs = Math.floor((difference / 1000) % 60);

      setTimeLeft({
        hours: hrs.toString().padStart(2, '0'),
        minutes: mins.toString().padStart(2, '0'),
        seconds: secs.toString().padStart(2, '0'),
        expired: false,
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);

    return () => clearInterval(interval);
  }, [endsAt]);

  return (
    <View style={[styles.container, { backgroundColor: theme.primary + '05' }]}>
      <View style={styles.header}>
        <View style={styles.titleCol}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>Ends in</Text>
        </View>

        {/* Beautiful Tickbox Timer */}
        <View style={styles.timerRow}>
          <View style={[styles.timeBox, { backgroundColor: theme.accent }]}>
            <Text style={styles.timeText}>{timeLeft.hours}</Text>
          </View>
          <Text style={[styles.colon, { color: theme.accent }]}>:</Text>
          <View style={[styles.timeBox, { backgroundColor: theme.accent }]}>
            <Text style={styles.timeText}>{timeLeft.minutes}</Text>
          </View>
          <Text style={[styles.colon, { color: theme.accent }]}>:</Text>
          <View style={[styles.timeBox, { backgroundColor: theme.accent }]}>
            <Text style={styles.timeText}>{timeLeft.seconds}</Text>
          </View>
        </View>
      </View>

      <FlatList
        horizontal
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ProductCard product={item} width={140} />}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        decelerationRate="fast"
        onScrollBeginDrag={() => scrollControl.setScrollEnabled(false)}
        onScrollEndDrag={() => scrollControl.setScrollEnabled(true)}
        onMomentumScrollEnd={() => scrollControl.setScrollEnabled(true)}
      />
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingVertical: 14,
    marginVertical: 6,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  titleCol: {
    flexDirection: 'column',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 2,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeBox: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 4,
    minWidth: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  colon: {
    fontSize: 12,
    fontWeight: '900',
    marginHorizontal: 3,
  },
  listContent: {
    paddingLeft: 16,
    paddingRight: 4,
  },
});
