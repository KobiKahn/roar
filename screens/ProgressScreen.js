import React from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { getRankProgress } from '../utils/progression.js';
import { getUserProgress } from '../utils/storage.js';
import { useAppTheme } from '../components/AppTheme.js';
import { colors as themeColors } from '../theme/colors.js';

const graphWidth = 220;
const graphHeight = 150;

function hasRealProgress(progress) {
  return progress.xp > 0 || progress.totalSessions > 0 || progress.history.length > 0;
}

function formatDate(value) {
  if (!value) {
    return 'Today';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(value));
}

function getVoiceSamples(history = []) {
  return history
    .filter((item) => typeof item.hz === 'number')
    .sort((first, second) => new Date(first.date || 0) - new Date(second.date || 0));
}

function getRecentWeekSamples(samples = []) {
  const sevenDaysAgo = Date.now() - 7 * 86400000;

  return samples.filter((sample) => new Date(sample.date || 0).getTime() >= sevenDaysAgo);
}

function getAllTimeBuckets(samples = [], bucketCount = 8) {
  if (samples.length <= bucketCount) {
    return samples;
  }

  const bucketSize = Math.ceil(samples.length / bucketCount);

  return Array.from({ length: Math.ceil(samples.length / bucketSize) }, (_, bucketIndex) => {
    const bucket = samples.slice(bucketIndex * bucketSize, bucketIndex * bucketSize + bucketSize);
    const averageHz = Math.round(bucket.reduce((total, sample) => total + sample.hz, 0) / bucket.length);
    const middleSample = bucket[Math.floor(bucket.length / 2)];

    return {
      ...middleSample,
      id: `bucket-${bucketIndex}`,
      hz: averageHz,
      title: 'Average voice depth',
    };
  });
}

function getGraphPoints(history = [], mode = 'week') {
  const allSamples = getVoiceSamples(history);
  const samples = mode === 'week' ? getRecentWeekSamples(allSamples) : getAllTimeBuckets(allSamples);

  if (!samples.length) {
    return {
      points: [],
      yLabels: [180, 140, 100],
    };
  }

  const hzValues = samples.map((sample) => sample.hz);
  const minHz = Math.min(...hzValues);
  const maxHz = Math.max(...hzValues);
  const yMin = Math.max(60, Math.floor((minHz - 10) / 10) * 10);
  const yMax = Math.ceil((maxHz + 10) / 10) * 10;
  const range = Math.max(1, yMax - yMin);

  const points = samples.map((sample, index) => ({
    ...sample,
    x: samples.length === 1 ? graphWidth / 2 : (index / (samples.length - 1)) * graphWidth,
    y: graphHeight - ((sample.hz - yMin) / range) * graphHeight,
  }));

  return {
    points,
    yLabels: [yMax, Math.round((yMax + yMin) / 2), yMin],
  };
}

function interpolateCurve(points = []) {
  if (points.length < 2) {
    return points;
  }

  const curve = [];

  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[index - 1] || points[index];
    const current = points[index];
    const next = points[index + 1];
    const afterNext = points[index + 2] || next;

    for (let step = 0; step <= 8; step += 1) {
      const t = step / 8;
      const t2 = t * t;
      const t3 = t2 * t;
      const x = 0.5 * (
        2 * current.x +
        (-previous.x + next.x) * t +
        (2 * previous.x - 5 * current.x + 4 * next.x - afterNext.x) * t2 +
        (-previous.x + 3 * current.x - 3 * next.x + afterNext.x) * t3
      );
      const y = 0.5 * (
        2 * current.y +
        (-previous.y + next.y) * t +
        (2 * previous.y - 5 * current.y + 4 * next.y - afterNext.y) * t2 +
        (-previous.y + 3 * current.y - 3 * next.y + afterNext.y) * t3
      );

      curve.push({ x, y });
    }
  }

  return curve;
}

function getLineSegments(points = []) {
  return points.slice(1).map((point, index) => {
    const previous = points[index];
    const dx = point.x - previous.x;
    const dy = point.y - previous.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = `${Math.atan2(dy, dx)}rad`;

    return {
      key: `${index}-${point.x}-${point.y}`,
      left: previous.x + dx / 2 - length / 2,
      top: previous.y + dy / 2,
      width: length + 1,
      angle,
    };
  });
}

export default function ProgressScreen() {
  const { colors } = useAppTheme();
  const [storedProgress, setStoredProgress] = React.useState(null);
  const [graphMode, setGraphMode] = React.useState('week');

  useFocusEffect(
    React.useCallback(() => {
      let isActive = true;

      getUserProgress()
        .then((progress) => {
          if (isActive) {
            setStoredProgress(progress);
          }
        })
        .catch(() => {});

      return () => {
        isActive = false;
      };
    }, [])
  );

  const progress = storedProgress;
  const hasProgress = Boolean(progress && hasRealProgress(progress));
  const rankProgress = getRankProgress(progress?.xp || 0);
  const graphData = getGraphPoints(progress?.history || [], graphMode);
  const graphPoints = graphData.points;
  const curvePoints = interpolateCurve(graphPoints);
  const curveSegments = getLineSegments(curvePoints);
  const recentHistory = progress?.history?.slice(0, 8) || [];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.heroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View>
          <Text style={[styles.label, { color: colors.muted }]}>Current Rank</Text>
          <Text style={[styles.rankText, { color: colors.text }]}>{progress?.rank || 'Fox'}</Text>
          <Text style={[styles.xpText, { color: colors.accentSoft }]}>{progress?.xp || 0} XP</Text>
        </View>
        <View style={styles.heroStats}>
          <Text style={[styles.averageText, { color: colors.text }]}>{progress?.averageHz || '--'}</Text>
          <Text style={[styles.averageLabel, { color: colors.muted }]}>average Hz</Text>
          <Text style={[styles.streakText, { color: colors.accentSoft }]}>🔥 {progress?.streak || 0} day streak</Text>
        </View>
      </View>

      {!hasProgress ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No progress yet</Text>
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            Complete a recording or training session to start building your voice history.
          </Text>
        </View>
      ) : null}

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Rank Progress</Text>
          <Text style={[styles.cardMeta, { color: colors.muted }]}>
            {rankProgress.nextRank ? `Toward ${rankProgress.nextRank.name}` : 'Max rank'}
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${rankProgress.progress * 100}%` }]} />
        </View>
        <Text style={styles.progressLabel}>
          {rankProgress.nextRank
            ? `${rankProgress.xpIntoRank}/${rankProgress.xpNeeded} XP in ${rankProgress.currentRank.name}`
            : 'Dragon rank unlocked'}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statValue, { color: colors.text }]}>{progress?.totalSessions || 0}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Sessions</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statValue, { color: colors.text }]}>🔥 {progress?.streak || 0}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Streak</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.statValue, { color: colors.text }]}>{progress?.bestHz || '--'}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Best Hz</Text>
        </View>
      </View>

      {graphPoints.length ? (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Voice Depth</Text>
          <Text style={[styles.cardMeta, { color: colors.muted }]}>Recent samples</Text>
        </View>
        <View style={styles.graphBox}>
          <View style={styles.yAxis}>
            {graphData.yLabels.map((label) => (
              <Text key={label} style={[styles.yAxisLabel, { color: colors.subtle }]}>{label} Hz</Text>
            ))}
          </View>

          <View style={styles.graphInner}>
            {[0, 1, 2].map((line) => (
              <View key={line} style={[styles.gridLine, { top: line * 74 }]} />
            ))}

            {curveSegments.map((segment) => (
              <View
                key={segment.key}
                style={[
                  styles.curveSegment,
                  {
                    backgroundColor: colors.accentSoft,
                    left: segment.left,
                    top: segment.top,
                    width: segment.width,
                    transform: [{ rotate: segment.angle }],
                  },
                ]}
              />
            ))}

            {graphPoints.length === 1 ? (
              <View
                style={[
                  styles.singlePoint,
                  {
                    backgroundColor: colors.accentSoft,
                    left: graphPoints[0].x - 5,
                    top: graphPoints[0].y - 5,
                  },
                ]}
              />
            ) : null}

          </View>
        </View>

        <View style={styles.graphModeRow}>
          {[
            { label: 'Week', value: 'week' },
            { label: 'All', value: 'all' },
          ].map((mode) => {
            const isSelected = graphMode === mode.value;

            return (
              <TouchableOpacity
                key={mode.value}
                style={[styles.graphModeButton, isSelected && styles.selectedGraphModeButton]}
                onPress={() => setGraphMode(mode.value)}
              >
                <Text style={[styles.graphModeText, isSelected && styles.selectedGraphModeText]}>{mode.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
      ) : null}

      {recentHistory.length ? (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Recent History</Text>
          <Text style={[styles.cardMeta, { color: colors.muted }]}>{recentHistory.length} items</Text>
        </View>
        {recentHistory.map((item) => (
          <View key={item.id} style={styles.historyRow}>
            <View style={styles.historyCopy}>
              <Text style={[styles.historyTitle, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.historyMeta, { color: colors.subtle }]}>
                {formatDate(item.date)} {item.hz ? `- ${item.hz} Hz` : ''} {item.wpm ? `- ${item.wpm} WPM` : ''}
              </Text>
            </View>
            <Text style={styles.historyXp}>+{item.xp || 0} XP</Text>
          </View>
        ))}
      </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: themeColors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 62,
    paddingBottom: 28,
  },
  heroCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    marginBottom: 14,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
    shadowColor: themeColors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  label: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  rankText: {
    color: themeColors.textPrimary,
    fontSize: 42,
    fontWeight: '900',
    lineHeight: 50,
    marginTop: 4,
  },
  xpText: {
    color: themeColors.accentSecondary,
    fontSize: 15,
    fontWeight: '900',
  },
  heroStats: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  averageText: {
    color: themeColors.textPrimary,
    fontSize: 24,
    fontWeight: '900',
  },
  averageLabel: {
    color: themeColors.textSecondary,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  streakText: {
    color: themeColors.accentSecondary,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 12,
  },
  emptyCard: {
    padding: 18,
    marginBottom: 14,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  emptyTitle: {
    color: themeColors.textPrimary,
    fontSize: 17,
    fontWeight: '900',
    marginBottom: 6,
  },
  emptyText: {
    color: themeColors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  card: {
    padding: 16,
    marginBottom: 14,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
    shadowColor: themeColors.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  cardTitle: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '900',
  },
  cardMeta: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '800',
  },
  progressTrack: {
    height: 8,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: themeColors.border,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: themeColors.accent,
  },
  progressLabel: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    minHeight: 78,
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: themeColors.card,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  statValue: {
    color: themeColors.textPrimary,
    fontSize: 18,
    fontWeight: '900',
  },
  statLabel: {
    color: themeColors.textSecondary,
    fontSize: 10,
    fontWeight: '800',
    marginTop: 4,
    textTransform: 'uppercase',
  },
  graphBox: {
    height: 150,
    flexDirection: 'row',
    alignItems: 'stretch',
    overflow: 'hidden',
    borderRadius: 10,
    backgroundColor: themeColors.cardSecondary,
  },
  yAxis: {
    width: 54,
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingLeft: 10,
    paddingRight: 6,
  },
  yAxisLabel: {
    color: themeColors.textSecondary,
    fontSize: 10,
    fontWeight: '800',
  },
  graphInner: {
    width: graphWidth,
    height: graphHeight,
    position: 'relative',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: themeColors.border,
  },
  curveSegment: {
    position: 'absolute',
    height: 3,
    borderRadius: 2,
    backgroundColor: themeColors.accentSecondary,
  },
  singlePoint: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: themeColors.accentSecondary,
  },
  graphModeRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  graphModeButton: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: themeColors.cardSecondary,
    borderColor: themeColors.border,
    borderWidth: 1,
  },
  selectedGraphModeButton: {
    backgroundColor: themeColors.accent,
    borderColor: themeColors.accentSecondary,
  },
  graphModeText: {
    color: themeColors.textSecondary,
    fontSize: 12,
    fontWeight: '900',
  },
  selectedGraphModeText: {
    color: themeColors.background,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomColor: themeColors.border,
    borderBottomWidth: 1,
  },
  historyCopy: {
    flex: 1,
    paddingRight: 12,
  },
  historyTitle: {
    color: themeColors.textPrimary,
    fontSize: 14,
    fontWeight: '900',
  },
  historyMeta: {
    color: themeColors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  historyXp: {
    color: themeColors.accentSecondary,
    fontSize: 12,
    fontWeight: '900',
  },
});
