import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import type { QuizQuestion } from '../../data/GameData';

type Props = {
  visible: boolean;
  title: string;
  questions: QuizQuestion[];
  onClose: (score: number) => void;
};

export function QuizModal({ visible, title, questions, onClose }: Props) {
  const [index, setIndex] = React.useState(0);
  const [score, setScore] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (visible) { setIndex(0); setScore(0); setPicked(null); }
  }, [visible]);

  const q = questions[index];
  const done = index >= questions.length;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={() => onClose(score)}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>{title}</Text>
          {done ? (
            <View style={styles.center}>
              <Text style={styles.big}>{score} / {questions.length}</Text>
              <Text style={styles.sub}>{score === questions.length ? 'Flawless frequency.' : 'Solid run — rematch?'}</Text>
              <Pressable style={styles.primary} onPress={() => onClose(score)} accessibilityRole="button">
                <Text style={styles.primaryText}>Done</Text>
              </Pressable>
            </View>
          ) : q ? (
            <View>
              <Text style={styles.progress}>{index + 1} of {questions.length}</Text>
              <Text style={styles.prompt}>{q.prompt}</Text>
              {q.options.map((opt, i) => {
                const answered = picked !== null;
                const isRight = answered && i === q.answerIndex;
                const isWrongPick = answered && i === picked && picked !== q.answerIndex;
                return (
                  <Pressable
                    key={`${q.id}-${i}`}
                    disabled={answered}
                    onPress={() => { setPicked(i); if (i === q.answerIndex) setScore((s) => s + 1); }}
                    style={[styles.option, isRight && styles.optionRight, isWrongPick && styles.optionWrong]}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.optionText, (isRight || isWrongPick) && styles.optionTextStrong]}>{opt}</Text>
                  </Pressable>
                );
              })}
              {picked !== null ? (
                <Pressable
                  style={styles.primary}
                  onPress={() => { setPicked(null); setIndex((n) => n + 1); }}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryText}>{index + 1 === questions.length ? 'Results' : 'Next'}</Text>
                </Pressable>
              ) : null}
              {picked !== null && q.fact ? <Text style={styles.fact}>{q.fact}</Text> : null}
            </View>
          ) : null}
          <Pressable onPress={() => onClose(score)} hitSlop={10} accessibilityRole="button">
            <Text style={styles.quit}>Quit game</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(3,8,6,0.72)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.inkSoft, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
    padding: spacing.lg, minHeight: '62%',
  },
  title: { color: colors.mint, fontSize: 13, fontWeight: '800', letterSpacing: 1.4, textTransform: 'uppercase' },
  progress: { color: colors.textFaint, fontSize: 12, marginTop: spacing.md },
  prompt: { color: colors.text, fontSize: 18, fontWeight: '700', marginTop: spacing.sm, marginBottom: spacing.lg, lineHeight: 26 },
  option: {
    backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md,
    marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.line,
  },
  optionRight: { borderColor: colors.mint, backgroundColor: 'rgba(114,241,184,0.12)' },
  optionWrong: { borderColor: colors.danger, backgroundColor: 'rgba(255,107,121,0.10)' },
  optionText: { color: colors.text, fontSize: 15 },
  optionTextStrong: { fontWeight: '800' },
  fact: { color: colors.textMuted, fontSize: 12, marginTop: spacing.sm, textAlign: 'center' },
  primary: { backgroundColor: colors.mint, borderRadius: 999, alignItems: 'center', paddingVertical: 13, marginTop: spacing.md },
  primaryText: { color: colors.ink, fontWeight: '800', fontSize: 15 },
  quit: { color: colors.textFaint, textAlign: 'center', marginTop: spacing.lg, fontSize: 13 },
  center: { alignItems: 'center', paddingVertical: spacing.xl },
  big: { color: colors.text, fontSize: 44, fontWeight: '800' },
  sub: { color: colors.textMuted, fontSize: 14, marginTop: spacing.sm },
});

export default QuizModal;
