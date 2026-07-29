import React from 'react';
import { Text } from 'react-native';
import { tracks } from '../../../data/catalog';
import { PageShell, TrackListRow, Card, CardTitle, PageProps, pageStyles } from './_shell';

export default function ExperimentPlaylistPage({ goBack, params, actions }: PageProps) {
  const mood = params?.mood ?? 'calm';
  const picks = tracks.filter((_, i) => i % 2 === 0).slice(0, 8);
  return (
    <PageShell title="The Experiment" subtitle={`A living ${mood} playlist · refreshes nightly`} onBack={goBack}>
      <Card>
        <CardTitle>How it mutates</CardTitle>
        <Text style={pageStyles.emptyBody}>
          The Experiment listens to what you skip, what you replay, and when you turn it up —
          then rewrites itself overnight. No two mornings sound the same.
        </Text>
      </Card>
      {picks.map((t) => (
        <TrackListRow key={t.id} track={t} onPress={() => actions?.playTrack(t, picks)} />
      ))}
    </PageShell>
  );
}
