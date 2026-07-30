import React from 'react';
import { Text } from 'react-native';
import { collections, trackById } from '../../../data/catalog';
import { PageShell, TrackListRow, PageProps, pageStyles } from './_shell';

export default function AlbumPage({ goBack, params, actions }: PageProps) {
  const album = collections.find((c) => c.id === params?.id) ??
    collections.find((c) => c.type === 'album')!;
  const albumTracks = album.trackIds.map((id) => trackById[id]).filter(Boolean);
  return (
    <PageShell title={album.title} subtitle={`${album.subtitle} · ${albumTracks.length} tracks`} onBack={goBack}>
      <Text style={pageStyles.emptyBody}>{album.description}</Text>
      {albumTracks.map((t) => (
        <TrackListRow key={t.id} track={t} onPress={() => actions?.playTrack(t, albumTracks)} />
      ))}
    </PageShell>
  );
}
