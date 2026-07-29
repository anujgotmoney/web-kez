import React from 'react';
import { collections } from '../../../data/catalog';
import { PageShell, EmptyState, PageProps } from './_shell';
import SectionShelf from '../../../../sections/SectionShelf';

export default function PlaylistsYouSavedPage({ goBack, actions }: PageProps) {
  const saved = collections.filter((c) => c.type === 'playlist');
  return (
    <PageShell title="Playlists you saved" subtitle={`${saved.length} in your library`} onBack={goBack}>
      {saved.length === 0 ? (
        <EmptyState title="No saved playlists" body="Save a playlist and it lands here for keeps." cta="Browse playlists" onCta={goBack} />
      ) : (
        <SectionShelf
          title="Saved"
          items={saved.map((collection) => ({ kind: 'collection', collection }))}
          actions={actions ?? { playTrack: () => {}, openCollection: () => {}, openPage: () => {}, playSample: () => {} }}
        />
      )}
    </PageShell>
  );
}
