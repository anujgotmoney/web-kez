import React from 'react';
import { tracks } from '../../../data/catalog';
import { PageShell, TrackListRow, EmptyState, PageProps } from './_shell';

export default function DownloadedSongsPage({ goBack, actions }: PageProps) {
  const downloaded = tracks.slice(0, 4);
  return (
    <PageShell title="Downloads" subtitle="Available tonight, offline-ready" onBack={goBack}>
      {downloaded.length === 0 ? (
        <EmptyState
          icon={require('../../../../assets/icons/png/floppy.png')}
          title="Nothing saved yet"
          body="Tap the save glyph on any track and it waits for you here — even when the network doesn't."
          cta="Find something to save"
          onCta={goBack}
        />
      ) : (
        downloaded.map((t) => (
          <TrackListRow key={t.id} track={t} onPress={() => actions?.playTrack(t, downloaded)} />
        ))
      )}
    </PageShell>
  );
}
