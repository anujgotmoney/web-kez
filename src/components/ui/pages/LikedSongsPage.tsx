import React from 'react';
import { tracks } from '../../../data/catalog';
import { PageShell, TrackListRow, PageProps } from './_shell';

export default function LikedSongsPage({ goBack, actions }: PageProps) {
  const liked = tracks.slice(2, 8);
  return (
    <PageShell title="Liked songs" subtitle={`${liked.length} favourites`} onBack={goBack}>
      {liked.map((t) => (
        <TrackListRow key={t.id} track={t} onPress={() => actions?.playTrack(t, liked)} />
      ))}
    </PageShell>
  );
}
