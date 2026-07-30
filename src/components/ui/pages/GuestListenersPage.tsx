import React from 'react';
import { Text } from 'react-native';
import { PageShell, EmptyState, PageProps, pageStyles } from './_shell';

export default function GuestListenersPage({ goBack }: PageProps) {
  return (
    <PageShell title="Guest listeners" subtitle="Who's tuned into your room" onBack={goBack}>
      <EmptyState
        icon={require('../../../../assets/icons/png/baby.png')}
        title="Host your first session"
        body="Start a listening room and friends can drop in as guests — you'll see every listener right here."
        cta="Start a room"
        onCta={goBack}
      />
      <Text style={pageStyles.emptyBody}>Guest audio stays on your device; nothing is uploaded.</Text>
    </PageShell>
  );
}
