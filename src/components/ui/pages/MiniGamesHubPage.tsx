import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { PageShell, PageProps } from './_shell';
import QuizModal from '../QuizModal';
import { GAMES, questionsForGame, type GameId } from '../../../data/GameData';
import { colors, radius, spacing } from '../../../theme';

export default function MiniGamesHubPage({ goBack, params }: PageProps) {
  const [active, setActive] = React.useState<GameId | null>(null);

  React.useEffect(() => {
    const direct = params?.game as GameId | undefined;
    if (direct && GAMES.some((g) => g.id === direct)) setActive(direct);
  }, [params?.game]);

  const game = active ? GAMES.find((g) => g.id === active)! : null;
  return (
    <PageShell title="Mini-games" subtitle="Play with your music, not just to it" onBack={goBack}>
      <View style={styles.grid}>
        {GAMES.map((g) => (
          <Pressable key={g.id} style={styles.cell} onPress={() => setActive(g.id)} accessibilityRole="button">
            <Image source={g.icon} style={styles.icon} />
            <Text style={styles.name}>{g.title}</Text>
            <Text style={styles.tagline}>{g.tagline}</Text>
            <Text style={styles.rounds}>{g.rounds} rounds</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.foot}>Scores stay on this device. New rounds every midnight.</Text>
      {game ? (
        <QuizModal
          visible={!!active}
          title={game.title}
          questions={questionsForGame(game.id).slice(0, game.rounds)}
          onClose={() => setActive(null)}
        />
      ) : null}
    </PageShell>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  cell: {
    flexBasis: '46%', flexGrow: 1, backgroundColor: colors.surface,
    borderRadius: radius.md, padding: spacing.md, minHeight: 170,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line,
  },
  icon: { width: 52, height: 52, borderRadius: radius.sm, marginBottom: spacing.sm },
  name: { color: colors.text, fontSize: 15, fontWeight: '700' },
  tagline: { color: colors.textMuted, fontSize: 11, marginTop: 4, lineHeight: 16 },
  rounds: { color: colors.mintDark, fontSize: 11, fontWeight: '700', marginTop: spacing.sm },
  foot: { color: colors.textFaint, fontSize: 11, textAlign: 'center', marginTop: spacing.xl },
});
