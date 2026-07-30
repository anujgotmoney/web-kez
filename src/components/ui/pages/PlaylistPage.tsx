import React from 'react';
import { Text } from 'react-native';
import { collections, trackById } from '../../../data/catalog';
import { PageShell, TrackListRow, PageProps, pageStyles } from './_shell';

export default function PlaylistPage({ goBack, params, actions }: PageProps) {
  const pl = collections.find((c) => c.id === params?.id) ??
    collections.find((c) => c.type === 'playlist')!;
  const plTracks = pl.trackIds.map((id) => trackById[id]).filter(Boolean);
  return (
    <PageShell title={pl.title} subtitle={pl.owner ? `By ${pl.owner}` : pl.subtitle} onBack={goBack}>
      <Text style={[pageStyles.emptyBody, { marginBottom: 8 }]}>{pl.description}</Text>
      {plTracks.map((t) => (
        <TrackListRow key={t.id} track={t} onPress={() => actions?.playTrack(t, plTracks)} />
      ))}
    </PageShell>
  );
}
