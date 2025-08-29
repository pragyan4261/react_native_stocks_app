import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, Dimensions, Pressable } from 'react-native';
import { useRoute, useTheme } from '@react-navigation/native';
import { getOverview, getDaily } from '@/api/alphaVantage';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import AddToWatchlistModal from '@/components/AddToWatchlistModal';
import { isInAnyList, removeFromAllLists } from '@/store/watchlists';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';

export default function ProductScreen() {
  const { symbol, fallbackName } = useRoute().params || {};
  const { colors } = useTheme();

  const [overview, setOverview] = useState(null);
  const [series, setSeries] = useState([]);   
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const [bookmarked, setBookmarked] = useState(false);
  const [showWL, setShowWL] = useState(false);

  const [range, setRange] = useState('3M');   
  const screenW = Dimensions.get('window').width;
  const [chartW, setChartW] = useState(screenW - 32);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [ov, ts] = await Promise.all([
          getOverview(symbol),
          getDaily(symbol),                
        ]);
        if (!alive) return;

        setOverview(ov);

        const tsd = ts?.['Time Series (Daily)'] || {};
        const rows = Object.keys(tsd)
          .sort()
          .map(d => ({ date: d, close: Number(tsd[d]['4. close']) }));
        setSeries(rows.slice(-260)); 
        setBookmarked(await isInAnyList(symbol));
      } catch (e) {
        setError(e.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, [symbol]);

  const last = series.length ? series[series.length - 1].close : undefined;
  const prev = series.length > 1 ? series[series.length - 2].close : last;

  const changePct = useMemo(() => {
    if (!last || !prev) return undefined;
    const pct = ((last - prev) / prev) * 100;
    return `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`;
  }, [last, prev]);

  const isUp = changePct?.startsWith('+');

  const daysFor = (r) => {
    switch (r) {
      case '1M': return 22;
      case '3M': return 66;
      case '6M': return 132;
      case '1Y': return 260;
      default:   return 66;
    }
  };

  const ranged = useMemo(() => {
    const n = daysFor(range);
    const slice  = series.slice(-n);
    const labels = slice.map(p => p.date).map((d, i) =>
      i % Math.ceil(slice.length / 6) === 0 ? d.slice(5) : ''
    );
    const data = slice.map(p => p.close);
    return { labels, data };
  }, [series, range]);

  if (loading) return <LoadingState />;
  if (error)   return <ErrorState message={error} />;
  if (!overview) return <ErrorState message="No overview available" />;

  const pretty = (v, fb = '-') => (v && v !== 'None' ? v : fb);
  const fmtNum = (v) => (v ? Number(v).toLocaleString() : '-');

  //Fundamentals exist? (Alpha Vantage often lacks fundamental overview data for non-US exchanges)
  const hasFundamentals =
    overview && overview.Name && overview.Name !== 'None' &&
    overview.MarketCapitalization && overview.MarketCapitalization !== 'None';

  return (
    <ScrollView contentContainerStyle={{ padding: 16, backgroundColor: colors.background }}>
      {/* Company card */}
      <View style={{
        backgroundColor: colors.card,
        borderRadius: 16,
        borderWidth: 1, borderColor: colors.border,
        padding: 14, position: 'relative',
        shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15, shadowRadius: 6, elevation: 3
      }}>
        {/* Bookmark toggle */}
        <Pressable
          onPress={async () => {
            if (!bookmarked) {
              setShowWL(true);
            } else {
              await removeFromAllLists(symbol);
              setBookmarked(false);
            }
          }}
          style={{ position: 'absolute', right: 12, top: 12 }}
          hitSlop={10}
        >
          <Ionicons
            name={bookmarked ? 'bookmark' : 'bookmark-outline'}
            size={24}
            color={bookmarked ? (isUp ? '#22c55e' : '#dc2626') : colors.text}
          />
        </Pressable>

        {/* Title + meta */}
        <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text, width: '80%' }}>
          {symbol} — {pretty(overview?.Name, fallbackName || symbol)}
        </Text>
        <Text style={{ marginTop: 4, color: colors.notification, textTransform: 'uppercase', letterSpacing: 0.4 }}>
          {pretty(overview?.Industry, '-')} • {pretty(overview?.Sector, '-')}
        </Text>

        {/* Price row */}
        <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 10 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>
            $ {last ? last.toFixed(2) : '-'}
          </Text>
          <Text style={{ fontWeight: '700', color: isUp ? '#22c55e' : '#dc2626' }}>
            {changePct ?? '--'}
          </Text>
        </View>

        {/* Chart */}
        <View style={{ marginTop: 12 }} onLayout={(e) => setChartW(e.nativeEvent.layout.width)}>
          {ranged.data?.length ? (
            <LineChart
              data={{ labels: ranged.labels, datasets: [{ data: ranged.data }] }}  // ✅ no scaling
              width={chartW}
              height={220}
              withDots={false}
              withShadow={false}
              withInnerLines
              withOuterLines
              withVerticalLabels
              fromZero
              chartConfig={{
                backgroundGradientFrom: colors.card,
                backgroundGradientTo: colors.card,
                decimalPlaces: 2,
                color: (opacity = 1) => `rgba(88,166,255,${opacity})`,
                labelColor: () => colors.text,
                propsForBackgroundLines: { stroke: colors.border, strokeDasharray: '' },
              }}
              bezier
              style={{ borderRadius: 12 }}
            />
          ) : (
            <Text style={{ color: colors.notification, textAlign: 'center', paddingVertical: 24 }}>
              No chart data
            </Text>
          )}

          {/* Range chips */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginTop: 8 }}>
            {['1M', '3M', '6M', '1Y'].map(r => (
              <Pressable
                key={r}
                onPress={() => setRange(r)}
                style={{
                  paddingVertical: 6, paddingHorizontal: 10, borderRadius: 16,
                  backgroundColor: range === r ? colors.card : 'transparent',
                  borderWidth: 1, borderColor: range === r ? colors.primary : colors.border
                }}
              >
                <Text style={{ color: range === r ? colors.text : colors.notification, fontWeight: '600' }}>
                  {r}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>

      {/* About + Metrics only if fundamentals exist */}
      {hasFundamentals ? (
        <>
          {/* About */}
          <View style={{
            backgroundColor: colors.card,
            borderRadius: 16, borderWidth: 1, borderColor: colors.border,
            padding: 14, marginTop: 14, elevation: 2,
            shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12, shadowRadius: 5
          }}>
            <Text style={{ fontWeight: '800', marginBottom: 8, color: colors.text }}>
              About {pretty(overview?.Name, symbol)}
            </Text>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              {!!overview?.Industry && (
                <View style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, backgroundColor: colors.background }}>
                  <Text style={{ color: colors.text, opacity: 0.8 }}>Industry: {overview.Industry}</Text>
                </View>
              )}
              {!!overview?.Sector && (
                <View style={{ paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999, backgroundColor: colors.background }}>
                  <Text style={{ color: colors.text, opacity: 0.8 }}>Sector: {overview.Sector}</Text>
                </View>
              )}
            </View>

            <Text style={{ lineHeight: 20, color: colors.text, opacity: 0.9 }}>
              {(overview?.Description || '—').slice(0, 800)}
            </Text>
          </View>

          {/* Metrics */}
          <View style={{
            backgroundColor: colors.card,
            borderRadius: 16, borderWidth: 1, borderColor: colors.border,
            padding: 12, marginTop: 14, elevation: 2,
            shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12, shadowRadius: 5
          }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {[
                ['52-Week Low',    pretty(overview['52WeekLow'])],
                ['Current price',  last ? last.toFixed(2) : '-'],
                ['52-Week High',   pretty(overview['52WeekHigh'])],
                ['Market Cap',     fmtNum(overview.MarketCapitalization)],
                ['P/E Ratio',      pretty(overview.PERatio)],
                ['Beta',           pretty(overview.Beta)],
                ['Dividend Yield', overview.DividendYield ? `${(Number(overview.DividendYield) * 100).toFixed(2)}%` : '-'],
                ['Profit Margin',  overview.ProfitMargin ? Number(overview.ProfitMargin).toFixed(3) : '-'],
              ].map(([label, value]) => (
                <View key={label} style={{ width: '33.333%', padding: 8 }}>
                  <Text style={{ fontSize: 12, color: colors.notification }}>{label}</Text>
                  <Text style={{ fontWeight: '700', color: colors.text, marginTop: 2 }}>{value}</Text>
                </View>
              ))}
            </View>
          </View>
        </>
      ) : (
        <View style={{
          padding: 12, marginTop: 12, borderRadius: 12,
          borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card
        }}>
          <Text style={{ color: colors.notification }}>
            Fundamentals are not available for this symbol/exchange.
          </Text>
        </View>
      )}

      <AddToWatchlistModal
        visible={showWL}
        symbol={symbol}
        onClose={async (changed) => {
          setShowWL(false);
          if (changed) setBookmarked(true);
        }}
      />
    </ScrollView>
  );
}
