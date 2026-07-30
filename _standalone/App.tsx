/**
 * Resonate Sample — standalone demo shell.
 *
 * A tiny self-contained app (single package id: com.resonatestudio.resonate.sample)
 * showcasing the Dunes sample station and the Resonate mini-games, with zero
 * native modules beyond the RN core: no expo-audio, no storage, no fonts.
 * Everything is plain React Native + unicode glyphs so the bundle stays lean.
 */
import React from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const C = {
  ink: '#07120F',
  inkSoft: '#101C18',
  surface: '#16231F',
  line: 'rgba(255,255,255,0.10)',
  text: '#F5F8F6',
  muted: '#A9B8B2',
  faint: '#71817B',
  mint: '#72F1B8',
  mintDark: '#2BD98C',
};

const SAMPLES = [
  { id: 's1', stage: 'Sample 1', title: 'Signal Bloom', mood: 'uplifting', bpm: 122 },
  { id: 's2', stage: 'Sample 2', title: 'Driftline', mood: 'calm', bpm: 88 },
  { id: 's3', stage: 'Sample 3', title: 'Afterparty Rain', mood: 'dreamy', bpm: 100 },
  { id: 's4', stage: 'Sample 4', title: 'Copper Fields', mood: 'warm', bpm: 96 },
  { id: 's5', stage: 'Sample 5', title: 'Night Currents', mood: 'deep', bpm: 110 },
  { id: 's6', stage: 'Sample 6', title: 'Sunroom Tape', mood: 'lo-fi', bpm: 82 },
];

const QUIZ = [
  { q: 'Which sample rides at 122 BPM?', options: ['Signal Bloom', 'Driftline', 'Sunroom Tape'], a: 0 },
  { q: '“Samples available…”', options: ['today only', 'every Friday', 'forever'], a: 0 },
  { q: 'The calmest cut on the shelf is…', options: ['Driftline', 'Copper Fields', 'Night Currents'], a: 0 },
  { q: 'How many samples post each evening?', options: ['Six', 'Three', 'Twelve'], a: 0 },
  { q: 'Sunroom Tape’s mood tag is…', options: ['lo-fi', 'deep', 'warm'], a: 0 },
];

export default function App() {
  const [playing, setPlaying] = React.useState<string | null>(null);
  const [seconds, setSeconds] = React.useState(0);
  const [qIndex, setQIndex] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [score, setScore] = React.useState(0);
  const [quizDone, setQuizDone] = React.useState(false);

  React.useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [playing]);

  const question = QUIZ[qIndex];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.ink} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>RESONATE STUDIO</Text>
        <Text style={styles.title}>Dunes Sample Station</Text>
        <Text style={styles.subtitle}>Six fresh cuts · available today only</Text>

        <View style={styles.tonight}>
          <Text style={styles.tonightIcon}>♪</Text>
          <Text style={styles.tonightText}>
            {playing ? `Previewing ${SAMPLES.find((s) => s.id === playing)?.title} · ${seconds}s` : 'Tap any sample to preview'}
          </Text>
        </View>

        {SAMPLES.map((s) => {
          const on = playing === s.id;
          return (
            <Pressable
              key={s.id}
              style={[styles.sampleRow, on && styles.sampleRowOn]}
              onPress={() => { setPlaying(on ? null : s.id); setSeconds(0); }}
            >
              <View style={[styles.playDot, on && styles.playDotOn]}>
                <Text style={[styles.playGlyph, on && styles.playGlyphOn]}>{on ? '❚❚' : '▶'}</Text>
              </View>
              <View style={styles.sampleMeta}>
                <Text style={styles.sampleTitle}>{s.title}</Text>
                <Text style={styles.sampleSub}>{s.stage} · {s.mood} · {s.bpm} BPM</Text>
              </View>
              <Text style={styles.sampleBadge}>TONIGHT</Text>
            </Pressable>
          );
        })}

        <Text style={[styles.eyebrow, { marginTop: 28 }]}>BRAIN BUZZ</Text>
        <Text style={styles.sectionTitle}>Sample Trivia Quiz</Text>
        {quizDone ? (
          <View style={styles.quizCard}>
            <Text style={styles.quizBig}>{score} / {QUIZ.length}</Text>
            <Text style={styles.quizNote}>{score === QUIZ.length ? 'Flawless frequency.' : 'Solid run — the shelf resets at midnight.'}</Text>
            <Pressable style={styles.primaryBtn} onPress={() => { setQuizDone(false); setQIndex(0); setScore(0); setPicked(null); }}>
              <Text style={styles.primaryBtnText}>Play again</Text>
            </Pressable>
          </View>
        ) : question ? (
          <View style={styles.quizCard}>
            <Text style={styles.quizProgress}>Question {qIndex + 1} of {QUIZ.length}</Text>
            <Text style={styles.quizPrompt}>{question.q}</Text>
            {question.options.map((opt, i) => {
              const answered = picked !== null;
              const right = answered && i === question.a;
              const wrong = answered && i === picked && picked !== question.a;
              return (
                <Pressable
                  key={i}
                  disabled={answered}
                  onPress={() => { setPicked(i); if (i === question.a) setScore((n) => n + 1); }}
                  style={[styles.option, right && styles.optionRight, wrong && styles.optionWrong]}
                >
                  <Text style={styles.optionText}>{opt}</Text>
                </Pressable>
              );
            })}
            {picked !== null ? (
              <Pressable
                style={styles.primaryBtn}
                onPress={() => {
                  setPicked(null);
                  if (qIndex + 1 >= QUIZ.length) setQuizDone(true);
                  else setQIndex((n) => n + 1);
                }}
              >
                <Text style={styles.primaryBtnText}>{qIndex + 1 >= QUIZ.length ? 'Results' : 'Next'}</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        <Text style={styles.foot}>Standalone demo shell · Resonate Studio · v1.0.0-sample</Text>
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.ink },
  scroll: { padding: 20, paddingTop: 24 },
  eyebrow: { color: C.mint, fontSize: 11, fontWeight: '700', letterSpacing: 2 },
  title: { color: C.text, fontSize: 26, fontWeight: '800', marginTop: 6 },
  subtitle: { color: C.muted, fontSize: 13, marginTop: 4, marginBottom: 16 },
  sectionTitle: { color: C.text, fontSize: 18, fontWeight: '700', marginTop: 6, marginBottom: 10 },
  tonight: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface,
    borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line,
    padding: 14, marginBottom: 14,
  },
  tonightIcon: { color: C.mint, fontSize: 20, marginRight: 10 },
  tonightText: { color: C.text, fontSize: 13, flex: 1 },
  sampleRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: C.inkSoft,
    borderRadius: 14, padding: 12, marginBottom: 10,
    borderWidth: StyleSheet.hairlineWidth, borderColor: C.line,
  },
  sampleRowOn: { borderColor: C.mint },
  playDot: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: C.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  playDotOn: { backgroundColor: C.mint },
  playGlyph: { color: C.mint, fontSize: 13 },
  playGlyphOn: { color: C.ink },
  sampleMeta: { flex: 1, marginLeft: 12 },
  sampleTitle: { color: C.text, fontSize: 15, fontWeight: '700' },
  sampleSub: { color: C.muted, fontSize: 11, marginTop: 2 },
  sampleBadge: { color: C.mintDark, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  quizCard: {
    backgroundColor: C.surface, borderRadius: 14, padding: 16,
    borderWidth: StyleSheet.hairlineWidth, borderColor: C.line,
  },
  quizProgress: { color: C.faint, fontSize: 11 },
  quizPrompt: { color: C.text, fontSize: 16, fontWeight: '700', marginVertical: 12 },
  quizBig: { color: C.text, fontSize: 40, fontWeight: '800', textAlign: 'center', marginVertical: 8 },
  quizNote: { color: C.muted, fontSize: 13, textAlign: 'center', marginBottom: 8 },
  option: {
    backgroundColor: C.inkSoft, borderRadius: 12, padding: 12, marginBottom: 8,
    borderWidth: 1, borderColor: C.line,
  },
  optionRight: { borderColor: C.mint, backgroundColor: 'rgba(114,241,184,0.12)' },
  optionWrong: { borderColor: '#FF6B79', backgroundColor: 'rgba(255,107,121,0.10)' },
  optionText: { color: C.text, fontSize: 14 },
  primaryBtn: { backgroundColor: C.mint, borderRadius: 999, alignItems: 'center', paddingVertical: 12, marginTop: 8 },
  primaryBtnText: { color: C.ink, fontWeight: '800', fontSize: 14 },
  foot: { color: C.faint, fontSize: 10, textAlign: 'center', marginTop: 24 },
});
