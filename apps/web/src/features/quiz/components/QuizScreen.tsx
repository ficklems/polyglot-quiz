import type { AnswerResult, OptionId, Round } from '@pq/shared';
import { lazy, Suspense, useCallback, useEffect, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { startNextQuestion, submitAnswer, type AnswerBody } from '../api/rounds-api';
import { answersLayout, optionState, optionText, splitEmoji } from '../quiz.utils';
import { AnswerOption } from './AnswerOption';
import { MatchingAnswer } from './MatchingAnswer';
import { OrderAnswer } from './OrderAnswer';
import { QuestionTimer } from './QuestionTimer';
import { QuitDialog } from './QuitDialog';
import { ReportDialog } from './ReportDialog';

// The map and its country shapes load only when a map question appears.
const MapAnswer = lazy(() => import('./MapAnswer').then((m) => ({ default: m.MapAnswer })));

type Props = {
  round: Round;
  /** Topic, themed quiz or "custom mix". */
  title: string;
  onFinish: (result: {
    score: number;
    correctCount: number;
    total: number;
    missedIds: string[];
  }) => void;
  onQuit: () => void;
  /** After every answer, so Review Mistakes can keep its list. */
  onAnswered?: (questionId: string, result: AnswerResult) => void;
};

type Phase = 'answering' | 'submitting' | 'feedback' | 'error';

const LETTERS = ['A', 'B', 'C', 'D'];

export function QuizScreen({ round, title, onFinish, onQuit, onAnswered }: Props) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('answering');
  const [picked, setPicked] = useState<OptionId | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [confirmingQuit, setConfirmingQuit] = useState(false);
  const [reporting, setReporting] = useState(false);
  // Questions reported in this round: the button then says so instead of offering it again.
  const [reportedIds, setReportedIds] = useState<string[]>([]);

  const question = round.questions[index];
  const total = round.questions.length;
  // Learning mode: no timer; "show the answer" stands in for running out of time.
  const timed = round.timed;
  const isLast = index === total - 1;

  const send = useCallback(
    async (body: AnswerBody) => {
      if (!question || phase !== 'answering') return;
      setPicked('optionId' in body ? body.optionId : null);
      setPhase('submitting');
      try {
        const res = await submitAnswer(round.roundId, question.id, body);
        setResult(res);
        setScore(res.score);
        if (res.correct) setCorrectCount((n) => n + 1);
        else setMissedIds((ids) => [...ids, question.id]);
        onAnswered?.(question.id, res);
        setPhase('feedback');
      } catch (error) {
        console.error(error);
        setPhase('error');
      }
    },
    [question, phase, round.roundId, onAnswered],
  );

  const onTimeUp = useCallback(() => void send({ optionId: null }), [send]);

  const goNext = async () => {
    if (isLast) {
      onFinish({ score, correctCount, total, missedIds });
      return;
    }
    try {
      await startNextQuestion(round.roundId);
    } catch (error) {
      console.error(error);
      setPhase('error');
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
    setResult(null);
    setPhase('answering');
  };

  // Closing the tab or reloading mid-round loses it too: let the browser ask.
  const roundOver = isLast && phase === 'feedback';
  useEffect(() => {
    if (roundOver) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [roundOver]);

  if (!question) return null;

  const correctText =
    result?.correctOptionId != null ? optionText(question, result.correctOptionId) : '';
  // Order and matching show the right answer in place, so the message only points to it.
  const shownInPlace = question.kind !== 'choice';
  const missed = !result?.timedOut ? 'Wrong' : timed ? 'Timeout' : 'Skipped';
  const feedback = !result
    ? null
    : result.correct
      ? t('quiz.feedbackCorrect', { points: result.pointsAwarded })
      : question.kind === 'map'
        ? t(`quiz.feedback${missed}Map`)
        : shownInPlace
          ? t(`quiz.feedback${missed}Below`)
          : t(`quiz.feedback${missed}`, { answer: correctText });

  return (
    <div className="quiz">
      <div className="quiz-top">
        <button
          type="button"
          className="icon-button"
          aria-label={t('quiz.quit')}
          onClick={() => setConfirmingQuit(true)}
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <span className="quiz-topic" data-testid="quiz-title">
          {title}
        </span>
      </div>

      {/* Disclose repeats (spec §4): the pool had too few questions the player hadn't seen. */}
      {index === 0 && round.repeatedCount > 0 && (
        <p className="status status--info">{t('quiz.repeated', { count: round.repeatedCount })}</p>
      )}

      <div className="quiz-status">
        <div className="progress-card">
          <div className="progress-labels">
            <span>{t('quiz.progress', { current: index + 1, total })}</span>
            <span className="progress-score">{t('quiz.score', { score })}</span>
          </div>
          <div
            className="progress-steps"
            style={{ '--steps': total } as CSSProperties}
            role="progressbar"
            aria-label={t('quiz.progressLabel')}
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={index + 1}
          >
            {round.questions.map((q, i) => (
              <span
                key={q.id}
                className={`progress-step${i <= index ? ' progress-step--done' : ''}`}
              />
            ))}
          </div>
        </div>
        {timed ? (
          <QuestionTimer
            key={question.id}
            running={phase === 'answering'}
            limitSeconds={question.timeLimitSeconds}
            onExpire={onTimeUp}
          />
        ) : (
          <div className="timer timer--off" role="img" aria-label={t('modes.noTimerLabel')}>
            <span className="timer-value" aria-hidden="true">
              ∞
            </span>
            <span className="timer-unit" aria-hidden="true">
              {t('modes.noTimer')}
            </span>
          </div>
        )}
      </div>

      <section className="question-card" aria-live="polite">
        <span className="format-badge">{t(`formats.${question.format}`)}</span>
        <h1 className="question-text">
          {splitEmoji(question.text).map((part, i) =>
            part.emoji ? (
              <span key={i} className="emoji-clue">
                {part.text}
              </span>
            ) : (
              part.text
            ),
          )}
        </h1>
      </section>

      {question.kind === 'choice' && (
        <div
          className={`answers answers--${answersLayout(question.format)}`}
          role="group"
          aria-label={t('quiz.answersLabel')}
        >
          {question.options.map((option, i) => (
            <AnswerOption
              key={option.id}
              letter={LETTERS[i] ?? ''}
              optionId={option.id}
              text={option.text}
              state={optionState(option.id, picked, result)}
              disabled={phase !== 'answering'}
              onPick={(id) => void send({ optionId: id })}
            />
          ))}
        </div>
      )}
      {question.kind === 'map' && (
        <Suspense fallback={<p className="status">{t('quiz.mapLoading')}</p>}>
          <MapAnswer
            key={question.id}
            pins={question.pins}
            picked={picked}
            result={result}
            disabled={phase !== 'answering'}
            onPick={(id) => void send({ optionId: id })}
          />
        </Suspense>
      )}
      {question.kind === 'order' && (
        <OrderAnswer
          key={question.id}
          options={question.options}
          disabled={phase !== 'answering'}
          result={result}
          onSubmit={(order) => void send({ order })}
        />
      )}
      {question.kind === 'matching' && (
        <MatchingAnswer
          key={question.id}
          left={question.left}
          right={question.right}
          disabled={phase !== 'answering'}
          result={result}
          onSubmit={(pairs) => void send({ pairs })}
        />
      )}

      <div className="quiz-bottom">
        {feedback && (
          <p
            className={`feedback feedback--${result?.correct ? 'ok' : missed === 'Skipped' ? 'neutral' : 'bad'}`}
            role="status"
          >
            {feedback}
          </p>
        )}
        {result?.explanation && (
          <p className="explanation">
            <span className="explanation-label">{t('quiz.explanation')}</span> {result.explanation}
          </p>
        )}
        {!timed && phase === 'answering' && (
          <button type="button" className="secondary-button" onClick={() => void onTimeUp()}>
            {t('quiz.showAnswer')}
          </button>
        )}
        {phase === 'error' && (
          <p className="status status--error" role="alert">
            {t('quiz.answerError')}
          </p>
        )}
        {phase === 'feedback' && (
          <button type="button" className="primary-button" onClick={() => void goNext()} autoFocus>
            {isLast ? t('quiz.finish') : t('quiz.next')}
          </button>
        )}
        {phase === 'feedback' && question && (
          <button
            type="button"
            className="secondary-button report-button"
            onClick={() => setReporting(true)}
            disabled={reportedIds.includes(question.id)}
          >
            {reportedIds.includes(question.id)
              ? t('quiz.reportSentButton')
              : t('quiz.reportButton')}
          </button>
        )}
      </div>

      <QuitDialog open={confirmingQuit} onStay={() => setConfirmingQuit(false)} onLeave={onQuit} />
      {question && (
        <ReportDialog
          open={reporting}
          questionId={question.id}
          roundId={round.roundId}
          lang={round.lang}
          onClose={() => setReporting(false)}
          onSent={(id) => setReportedIds((ids) => [...ids, id])}
        />
      )}
    </div>
  );
}
