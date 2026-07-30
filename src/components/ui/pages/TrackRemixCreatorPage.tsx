import React from 'react';
import { Text } from 'react-native';
import { tracks } from '../../../data/catalog';
import { PageShell, Card, CardTitle, EmptyState, PageProps, pageStyles } from './_shell';

export default function TrackRemixCreatorPage({ goBack, params }: PageProps) {
  const base = tracks.find((t) => t.id === params?.trackId) ?? tracks[0];
  return (
    <PageShell title="Remix creator" subtitle={`Source: ${base.title}`} onBack={goBack}>
      <Card>
        <CardTitle>Stems (demo)</CardTitle>
        <Text style={pageStyles.emptyBody}>Vocals · Drums · Bass · Texture — drag, mute, repitch.</Text>
      </Card>
      <EmptyState
        icon={require('../../../../assets/icons/png/flask.png')}
        title="Remix lab warms up"
        body="Pick a track, pull its stems apart, and publish your flip to your profile. Full stem separation arrives with the creator beta."
        cta="Try a sample instead"
        onCta={goBack}
      />
    </PageShell>
  );
}
