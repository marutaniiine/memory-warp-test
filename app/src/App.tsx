import { useState, useEffect, useRef } from 'react';
import { SCENARIOS } from './scenarios';
import type { Scenario } from './scenarios';

type Phase = 'home' | 'reading' | 'waiting' | 'quiz' | 'result' | 'final';

interface Answer {
  questionIdx: number;
  chosen: number;
  correct: number;
  isCorrect: boolean;
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('home');
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [scenario, setScenario] = useState<Scenario>(SCENARIOS[0]);
  const [countdown, setCountdown] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [allResults, setAllResults] = useState<{ scenario: Scenario; answers: Answer[] }[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = () => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  };

  const startReading = (s: Scenario) => {
    setScenario(s);
    setPhase('reading');
    setCountdown(s.readingTime);
  };

  useEffect(() => {
    if (phase === 'reading') {
      clearTimer();
      timerRef.current = setInterval(() => {
        setCountdown(c => {
          if (c <= 1) {
            clearTimer();
            setPhase('waiting');
            setCountdown(5);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    }
    return clearTimer;
  }, [phase, scenario]);

  useEffect(() => {
    if (phase === 'waiting') {
      clearTimer();
      timerRef.current = setInterval(() => {
        setCountdown(c => {
          if (c <= 1) {
            clearTimer();
            setPhase('quiz');
            setQuestionIdx(0);
            setAnswers([]);
            setSelected(null);
            setRevealed(false);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    }
    return clearTimer;
  }, [phase]);

  const handleAnswer = (optIdx: number) => {
    if (revealed) return;
    setSelected(optIdx);
    setRevealed(true);
    const q = scenario.questions[questionIdx];
    const newAnswer: Answer = {
      questionIdx, chosen: optIdx, correct: q.correct,
      isCorrect: optIdx === q.correct,
    };
    setAnswers(prev => [...prev, newAnswer]);
  };

  const nextQuestion = (currentAnswers: Answer[]) => {
    if (questionIdx + 1 < scenario.questions.length) {
      setQuestionIdx(q => q + 1);
      setSelected(null);
      setRevealed(false);
    } else {
      setAllResults(prev => [...prev, { scenario, answers: currentAnswers }]);
      setPhase('result');
    }
  };

  const nextScenario = () => {
    const next = scenarioIdx + 1;
    if (next < SCENARIOS.length) {
      setScenarioIdx(next);
      startReading(SCENARIOS[next]);
    } else {
      setPhase('final');
    }
  };

  const restart = () => {
    setScenarioIdx(0);
    setAllResults([]);
    setPhase('home');
  };

  const bg = 'linear-gradient(135deg, #0d0d1f 0%, #1a0a2e 60%, #0d1f2e 100%)';
  const font = "'Segoe UI','Hiragino Sans',sans-serif";

  if (phase === 'home') return (
    <div style={{ minHeight: '100vh', background: bg, color: 'white', fontFamily: font, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', fontSize: '16px' }}>
      <div style={{ maxWidth: '600px', width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: '64px', marginBottom: '16px' }}>🧠</div>
        <h1 style={{ fontSize: 'clamp(24px, 5vw, 36px)', fontWeight: 900, margin: '0 0 12px', background: 'linear-gradient(135deg, #a259ff, #ff6b6b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          記憶変形テスト
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, marginBottom: '32px', fontSize: '15px' }}>
          短い文章を読んで、しばらくしてから質問に答えよう。<br />
          人間の記憶は思いのほか「<strong style={{ color: '#a259ff' }}>変形</strong>」している——
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '28px' }}>
          {SCENARIOS.map((s, i) => (
            <button key={s.id} onClick={() => { setScenarioIdx(i); startReading(s); }}
              style={{
                padding: '14px 18px', borderRadius: '12px',
                background: 'rgba(162,89,255,0.08)', border: '1px solid rgba(162,89,255,0.25)',
                color: 'white', fontSize: '16px', cursor: 'pointer', textAlign: 'left',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                fontFamily: font, transition: 'background 0.2s',
              }}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(162,89,255,0.18)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(162,89,255,0.08)'; }}
            >
              <span><strong>シナリオ {i + 1}:</strong> {s.title}</span>
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>読書 {s.readingTime}秒 · {s.questions.length}問</span>
            </button>
          ))}
        </div>

        <button onClick={() => { setScenarioIdx(0); startReading(SCENARIOS[0]); }} style={{
          padding: '14px 40px', borderRadius: '12px', border: 'none',
          background: 'linear-gradient(135deg, #a259ff, #e94560)',
          color: 'white', fontSize: '17px', fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 6px 24px rgba(162,89,255,0.35)',
          fontFamily: font,
        }}>シナリオ1から始める</button>

        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', marginTop: '16px' }}>
          全{SCENARIOS.length}シナリオ · 合計{SCENARIOS.reduce((s, sc) => s + sc.questions.length, 0)}問
        </p>
      </div>
    </div>
  );

  if (phase === 'reading') return (
    <div style={{ minHeight: '100vh', background: bg, color: 'white', fontFamily: font, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ maxWidth: '640px', width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>シナリオ {scenarioIdx + 1}/{SCENARIOS.length}</div>
            <h2 style={{ margin: 0, fontSize: '20px', color: '#a259ff' }}>{scenario.title}</h2>
          </div>
          <div style={{
            width: '60px', height: '60px', borderRadius: '50%',
            border: `4px solid ${countdown <= 8 ? '#ff6b6b' : '#a259ff'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '22px', fontWeight: 900,
            color: countdown <= 8 ? '#ff6b6b' : 'white',
          }}>
            {countdown}
          </div>
        </div>
        <div style={{
          background: 'rgba(255,255,255,0.05)', borderRadius: '16px', padding: '28px',
          lineHeight: 2, fontSize: '16px', border: '1px solid rgba(162,89,255,0.3)',
          whiteSpace: 'pre-line', color: 'rgba(255,255,255,0.9)',
        }}>
          {scenario.story}
        </div>
        <p style={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center', marginTop: '14px', fontSize: '13px' }}>
          {countdown}秒後に文章が消えます。よく読んで記憶してください。
        </p>
      </div>
    </div>
  );

  if (phase === 'waiting') return (
    <div style={{ minHeight: '100vh', background: bg, color: 'white', fontFamily: font, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '24px' }}>
      <div style={{ fontSize: '72px', marginBottom: '20px' }}>😶</div>
      <h2 style={{ fontSize: '24px', marginBottom: '12px' }}>文章が消えました</h2>
      <p style={{ color: 'rgba(255,255,255,0.5)', marginBottom: '24px' }}>
        {countdown}秒後にテストが始まります
      </p>
      <div style={{ fontSize: '56px', fontWeight: 900, color: '#a259ff' }}>{countdown}</div>
    </div>
  );

  if (phase === 'quiz') {
    const q = scenario.questions[questionIdx];
    const totalQ = scenario.questions.length;
    const currentAnswers = answers;
    return (
      <div style={{ minHeight: '100vh', background: bg, color: 'white', fontFamily: font, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ maxWidth: '600px', width: '100%' }}>
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '13px', color: 'rgba(255,255,255,0.5)' }}>
              <span>問題 {questionIdx + 1} / {totalQ}</span>
              <span>{scenario.title}</span>
            </div>
            <div style={{ height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px' }}>
              <div style={{ height: '100%', width: `${(questionIdx / totalQ) * 100}%`, background: '#a259ff', transition: 'width 0.3s' }} />
            </div>
          </div>

          <h3 style={{ fontSize: '18px', marginBottom: '20px', lineHeight: 1.6 }}>{q.text}</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
            {q.options.map((opt, i) => {
              let bgColor = 'rgba(255,255,255,0.06)';
              let border = '1px solid rgba(255,255,255,0.15)';
              let color = 'white';
              if (revealed) {
                if (i === q.correct) { bgColor = 'rgba(76,175,80,0.25)'; border = '1px solid #4caf50'; color = '#4caf50'; }
                else if (i === selected && i !== q.correct) { bgColor = 'rgba(244,67,54,0.25)'; border = '1px solid #f44336'; color = '#f44336'; }
              }
              return (
                <button key={i} onClick={() => handleAnswer(i)} disabled={revealed}
                  style={{
                    padding: '14px 18px', borderRadius: '10px', background: bgColor, border, color,
                    fontSize: '16px', cursor: revealed ? 'default' : 'pointer', textAlign: 'left',
                    transition: 'all 0.2s', fontFamily: font,
                    display: 'flex', alignItems: 'center', gap: '10px',
                  }}>
                  <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', flexShrink: 0 }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          {revealed && (
            <>
              <div style={{
                background: selected === q.correct ? 'rgba(76,175,80,0.1)' : 'rgba(244,67,54,0.1)',
                border: `1px solid ${selected === q.correct ? '#4caf50' : '#f44336'}`,
                borderRadius: '10px', padding: '14px', marginBottom: '14px',
              }}>
                <div style={{ fontWeight: 700, marginBottom: '6px', color: selected === q.correct ? '#4caf50' : '#f44336' }}>
                  {selected === q.correct ? '✓ 正解！' : '✗ 不正解'}
                </div>
                <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.6 }}>
                  {q.explanation}
                </div>
              </div>
              <button onClick={() => nextQuestion([...currentAnswers])} style={{
                width: '100%', padding: '14px', borderRadius: '10px', border: 'none',
                background: 'linear-gradient(135deg, #a259ff, #e94560)',
                color: 'white', fontSize: '16px', fontWeight: 700, cursor: 'pointer', fontFamily: font,
              }}>
                {questionIdx + 1 < totalQ ? '次の問題へ →' : '結果を見る'}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  if (phase === 'result') {
    const correct = answers.filter(a => a.isCorrect).length;
    const total = scenario.questions.length;
    return (
      <div style={{ minHeight: '100vh', background: bg, color: 'white', fontFamily: font, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ maxWidth: '600px', width: '100%' }}>
          <h2 style={{ textAlign: 'center', fontSize: '22px', marginBottom: '8px' }}>「{scenario.title}」の結果</h2>
          <div style={{ textAlign: 'center', marginBottom: '24px' }}>
            <span style={{ fontSize: '52px', fontWeight: 900, color: correct >= 4 ? '#4caf50' : correct >= 3 ? '#ffd700' : '#ff6b6b' }}>
              {correct}
            </span>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '20px' }}> / {total} 問正解</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
            {scenario.questions.map((q, i) => {
              const ans = answers[i];
              if (!ans) return null;
              return (
                <div key={i} style={{
                  background: ans.isCorrect ? 'rgba(76,175,80,0.08)' : 'rgba(244,67,54,0.08)',
                  border: `1px solid ${ans.isCorrect ? 'rgba(76,175,80,0.25)' : 'rgba(244,67,54,0.25)'}`,
                  borderRadius: '10px', padding: '12px',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: ans.isCorrect ? 0 : '4px' }}>
                    <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>Q{i + 1}. {q.text}</span>
                    <span style={{ color: ans.isCorrect ? '#4caf50' : '#ff6b6b', fontWeight: 700 }}>
                      {ans.isCorrect ? '✓' : '✗'}
                    </span>
                  </div>
                  {!ans.isCorrect && (
                    <div style={{ fontSize: '13px' }}>
                      <span style={{ color: '#ff9f43' }}>あなた: {q.options[ans.chosen]}</span>
                      <span style={{ color: 'rgba(255,255,255,0.3)', margin: '0 6px' }}>→</span>
                      <span style={{ color: '#4caf50' }}>正解: {q.options[q.correct]}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={restart} style={{
              flex: 1, padding: '12px', borderRadius: '10px',
              border: '1px solid rgba(255,255,255,0.2)', background: 'transparent',
              color: 'white', fontSize: '15px', cursor: 'pointer', fontFamily: font,
            }}>🏠 ホームへ</button>
            {scenarioIdx + 1 < SCENARIOS.length ? (
              <button onClick={nextScenario} style={{
                flex: 2, padding: '12px', borderRadius: '10px', border: 'none',
                background: 'linear-gradient(135deg, #a259ff, #e94560)',
                color: 'white', fontSize: '15px', fontWeight: 700, cursor: 'pointer', fontFamily: font,
              }}>次のシナリオへ →</button>
            ) : (
              <button onClick={() => setPhase('final')} style={{
                flex: 2, padding: '12px', borderRadius: '10px', border: 'none',
                background: 'linear-gradient(135deg, #ffd700, #ff9f43)',
                color: '#000', fontSize: '15px', fontWeight: 700, cursor: 'pointer', fontFamily: font,
              }}>🏆 最終結果を見る</button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'final') {
    const totalCorrect = allResults.reduce((sum, r) => sum + r.answers.filter(a => a.isCorrect).length, 0);
    const totalQuestions = allResults.reduce((sum, r) => sum + r.scenario.questions.length, 0);
    const pct = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    const rank = pct >= 90 ? { label: '記憶の達人', emoji: '🏆', color: '#ffd700' }
      : pct >= 70 ? { label: '優秀な記憶力', emoji: '🥈', color: '#c0c0c0' }
      : pct >= 50 ? { label: '平均的な記憶力', emoji: '🧠', color: '#a259ff' }
      : { label: '記憶は変形しやすい', emoji: '🌀', color: '#ff6b6b' };

    return (
      <div style={{ minHeight: '100vh', background: bg, color: 'white', fontFamily: font, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div style={{ maxWidth: '600px', width: '100%', textAlign: 'center' }}>
          <div style={{ fontSize: '64px', marginBottom: '12px' }}>{rank.emoji}</div>
          <h2 style={{ fontSize: '28px', fontWeight: 900, color: rank.color, marginBottom: '8px' }}>{rank.label}</h2>
          <div style={{ marginBottom: '8px' }}>
            <span style={{ fontSize: '52px', fontWeight: 900, color: rank.color }}>{totalCorrect}</span>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '20px' }}> / {totalQuestions}問</span>
          </div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: rank.color, marginBottom: '24px' }}>正解率 {pct}%</div>

          <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '18px', marginBottom: '20px', textAlign: 'left' }}>
            {allResults.map((r, i) => {
              const c = r.answers.filter(a => a.isCorrect).length;
              const t = r.scenario.questions.length;
              const p = Math.round((c / t) * 100);
              return (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < allResults.length - 1 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                  <span style={{ fontSize: '14px' }}>{r.scenario.title}</span>
                  <span style={{ fontSize: '14px', fontWeight: 700, color: p >= 80 ? '#4caf50' : p >= 60 ? '#ffd700' : '#ff6b6b' }}>
                    {c}/{t} ({p}%)
                  </span>
                </div>
              );
            })}
          </div>

          <div style={{ background: 'rgba(162,89,255,0.1)', borderRadius: '12px', padding: '16px', marginBottom: '24px', textAlign: 'left', fontSize: '14px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.7 }}>
            <strong style={{ color: '#a259ff' }}>記憶変形とは？</strong><br />
            人間の記憶は録音・録画ではなく、想起のたびに「再構成」されます。感情・先入観・文脈が情報を追加・削除・変形します。これは「記憶の再固定化」と呼ばれる現象で、目撃証言の信頼性に関わります。
          </div>

          <button onClick={restart} style={{
            padding: '14px 36px', borderRadius: '12px', border: 'none',
            background: 'linear-gradient(135deg, #a259ff, #e94560)',
            color: 'white', fontSize: '16px', fontWeight: 700, cursor: 'pointer', fontFamily: font,
          }}>もう一度挑戦する</button>
        </div>
      </div>
    );
  }

  return null;
}
