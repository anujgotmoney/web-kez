import React from 'react';
import { tracks } from '../../../data/catalog';
import { PageShell, TrackListRow, PageProps } from './_shell';

export default function ArtistPage({ goBack, params, actions }: PageProps) {
  const name = params?.name ?? tracks[0]?.artist ?? 'Unknown artist';
  const artistTracks = tracks.filter((t) => t.artist === name);
  const list = artistTracks.length > 0 ? artistTracks : tracks.slice(0, 6);
  return (
    <PageShell title={name} subtitle={`${list.length} tracks in Resonate`} onBack={goBack}>
      {list.map((t) => (
        <TrackListRow key={t.id} track={t} onPress={() => actions?.playTrack(t, list)} />
      ))}
    </PageShell>
  );
}
