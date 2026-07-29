import React from 'react';
import { Text, View } from 'react-native';
import { tracks } from '../../../data/catalog';
import { PageShell, TrackListRow, PageProps, pageStyles } from './_shell';
import { colors } from '../../../theme';

export default function TopPlayedPage({ goBack, actions }: PageProps) {
  const top = tracks.slice(0, 10);
  return (
    <PageShell title="Your top played" subtitle="This week's rotation" onBack={goBack}>
      {top.map((t, i) => (
        <View key={t.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ color: colors.textFaint, width: 24, fontWeight: '700' }}>{i + 1}</Text>
          <View style={{ flex: 1 }}>
            <TrackListRow track={t} onPress={() => actions?.playTrack(t, top)} />
          </View>
        </View>
      ))}
    </PageShell>
  );
}
