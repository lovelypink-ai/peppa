import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
  AlertCircle,
} from 'lucide-react';
import {
  CONVERSATION_QUESTIONS,
  ConversationQuestion,
  validateStudentAnswer,
} from './data/questions';
import { PeppaHead, PeppaMood } from './components/PeppaHead';
import { FireworksCanvas } from './components/FireworksCanvas';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { playFireworkSound, playGentleErrorSound, speakPeppaText } from './utils/sound';

interface CelebrationState {
  visible: boolean;
  spokenAnswer: string;
  feedbackEn: string;
  feedbackZh: string;
}

export default function App() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [studentName, setStudentName] = useState<string | null>(null);
  const [answerInput, setAnswerInput] = useState('');
  const [completedAnswers, setCompletedAnswers] = useState<Record<string, string>>({});
  const [inlineFeedback, setInlineFeedback] = useState<{
    en: string;
    zh: string;
  } | null>(null);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showHints, setShowHints] = useState(true);
  const [requireFullSentence, setRequireFullSentence] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [celebration, setCelebration] = useState<CelebrationState>({
    visible: false,
    spokenAnswer: '',
    feedbackEn: '',
    feedbackZh: '',
  });

  const currentQuestion: ConversationQuestion = CONVERSATION_QUESTIONS[currentIndex];
  const completedCount = Object.keys(completedAnswers).length;

  const {
    isSupported: isMicSupported,
    isListening,
    errorMessage: micError,
    clearError: clearMicError,
    startListening,
    stopListening,
  } = useSpeechRecognition((transcript) => {
    setAnswerInput(transcript);
    if (inlineFeedback) {
      setInlineFeedback(null);
    }
  });

  const speakCurrentQuestion = useCallback(
    (question: ConversationQuestion, nameOverride?: string | null) => {
      if (!soundEnabled) return () => {};
      const activeName = nameOverride !== undefined ? nameOverride : studentName;
      const spokenLine =
        question.type === 'routine' && activeName
          ? `${activeName}, ${question.prompt}`
          : question.prompt;

      return speakPeppaText(spokenLine, soundEnabled, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [soundEnabled, studentName]
  );

  // Speak automatically when question changes (if sound is enabled and not showing fireworks)
  useEffect(() => {
    if (celebration.visible) return;
    const cancel = speakCurrentQuestion(currentQuestion);
    return () => {
      cancel();
    };
  }, [currentIndex, celebration.visible, speakCurrentQuestion, currentQuestion]);

  const selectQuestion = (index: number) => {
    stopListening();
    clearMicError();
    setInlineFeedback(null);
    setAnswerInput('');
    setCelebration((prev) => ({ ...prev, visible: false }));
    setCurrentIndex(index);
  };

  const handleRestart = () => {
    stopListening();
    clearMicError();
    setStudentName(null);
    setCompletedAnswers({});
    setAnswerInput('');
    setInlineFeedback(null);
    setCelebration({
      visible: false,
      spokenAnswer: '',
      feedbackEn: '',
      feedbackZh: '',
    });
    setCurrentIndex(0);
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      setInlineFeedback(null);
      startListening();
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isListening) {
      stopListening();
    }

    const result = validateStudentAnswer(
      currentQuestion,
      answerInput,
      requireFullSentence
    );

    if (!result.isCorrect) {
      setInlineFeedback({
        en: result.feedbackEn,
        zh: result.feedbackZh,
      });
      playGentleErrorSound(soundEnabled);
      return;
    }

    const updatedName = result.extractedName || studentName;
    if (result.extractedName) {
      setStudentName(result.extractedName);
    }

    const trimmedAnswer = answerInput.trim();
    setCompletedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: trimmedAnswer,
    }));
    setInlineFeedback(null);
    playFireworkSound(soundEnabled);

    if (soundEnabled) {
      const praiseLine =
        currentQuestion.type === 'name' && updatedName
          ? `Nice to meet you, ${updatedName}!`
          : updatedName
          ? `Great job, ${updatedName}!`
          : 'Great job!';
      speakPeppaText(praiseLine, true, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    }

    setCelebration({
      visible: true,
      spokenAnswer: trimmedAnswer,
      feedbackEn: result.feedbackEn,
      feedbackZh: result.feedbackZh,
    });
  };

  const handleNextQuestion = () => {
    setCelebration((prev) => ({ ...prev, visible: false }));
    setAnswerInput('');
    setInlineFeedback(null);
    clearMicError();
    if (currentIndex < CONVERSATION_QUESTIONS.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const peppaMood: PeppaMood = celebration.visible
    ? 'celebrating'
    : isListening
    ? 'listening'
    : isSpeaking
    ? 'speaking'
    : inlineFeedback
    ? 'encouraging'
    : 'idle';

  const jumpToPeriod = (period: ConversationQuestion['period']) => {
    const targetIdx = CONVERSATION_QUESTIONS.findIndex((q) => q.period === period);
    if (targetIdx !== -1) {
      selectQuestion(targetIdx);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 py-3.5">
          {/* Zone 1: Brand Title */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              selectQuestion(0);
            }}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-pink-600 whitespace-nowrap shrink-0"
          >
            Peppa&apos;s English Talk
          </a>

          {/* Zone 2: Single-Line Period Jump Links */}
          <nav
            aria-label="Conversation topics"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            {(['Greeting', 'Morning', 'Afternoon', 'Evening'] as const).map((period) => {
              const isActive = currentQuestion.period === period;
              return (
                <button
                  key={period}
                  type="button"
                  onClick={() => jumpToPeriod(period)}
                  className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 ${
                    isActive
                      ? 'border-pink-600 text-slate-900 font-semibold'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {period}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Restart
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Zone Educational Stage */}
      <main id="top" className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left / Main Interactive Stage */}
          <section
            aria-label="Peppa Pig conversation stage"
            className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm"
          >
            {/* Unboxed Metadata Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-500 pb-5 border-b border-slate-100">
              <div className="flex items-center gap-2 tabular-nums">
                <span className="font-semibold text-slate-700">
                  Question {currentQuestion.indexLabel} of 0{CONVERSATION_QUESTIONS.length}
                </span>
                <span aria-hidden="true">·</span>
                <span>{currentQuestion.period}</span>
                {studentName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-pink-700 font-medium">Student: {studentName}</span>
                  </>
                )}
              </div>
              <div className="tabular-nums font-medium text-slate-600">
                {completedCount} / {CONVERSATION_QUESTIONS.length} Completed
              </div>
            </div>

            {/* Peppa Pig Large Head + Speech Bubble */}
            <div className="mt-6 flex flex-col items-center text-center">
              <PeppaHead mood={peppaMood} isSpeaking={isSpeaking} />

              {/* Speech Bubble */}
              <div className="relative mt-6 w-full max-w-xl rounded-2xl border border-pink-200 bg-pink-50/60 px-5 py-5 sm:px-7 sm:py-6">
                {/* Speech Bubble Pointer Triangle */}
                <div
                  className="absolute -top-2.5 left-1/2 -translate-x-1/2 h-4 w-4 rotate-45 border-l border-t border-pink-200 bg-pink-50"
                  aria-hidden="true"
                />

                <div className="flex items-start justify-between gap-4 text-left">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-pink-700">
                      Peppa asks{studentName && currentQuestion.type === 'routine' ? ` ${studentName}` : ''}
                    </p>
                    <h1
                      className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
                      style={{ textWrap: 'balance' }}
                    >
                      {currentQuestion.prompt}
                    </h1>
                    {showHints && (
                      <p className="mt-1.5 text-sm text-slate-600">
                        {currentQuestion.zhPrompt}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => speakCurrentQuestion(currentQuestion)}
                    aria-label="Listen to Peppa's question again"
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-pink-200 bg-white text-pink-600 transition-colors hover:bg-pink-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600 cursor-pointer"
                    title="再聽一次 (Listen again)"
                  >
                    <Volume2 className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>

                {showHints && (
                  <div className="mt-4 pt-3 border-t border-pink-200/70 flex flex-wrap items-center justify-between gap-2 text-left text-xs sm:text-sm">
                    <span className="text-slate-600">
                      句型提示：{' '}
                      <strong className="font-semibold text-slate-900">
                        {currentQuestion.sampleAnswer}
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Microphone & Student Answer Input Section */}
            <form onSubmit={handleSubmit} className="mt-7">
              <label
                htmlFor="student-voice-input"
                className="block text-sm font-semibold text-slate-800 mb-2.5"
              >
                用麥克風說出回答，或直接輸入英文句子 (Speak or type your answer)
              </label>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {/* Microphone Toggle Button */}
                <div className="relative flex items-center justify-center shrink-0">
                  {isListening && (
                    <span
                      className="absolute inset-0 rounded-xl bg-pink-400 animate-mic-ripple pointer-events-none"
                      aria-hidden="true"
                    />
                  )}
                  <button
                    type="button"
                    onClick={handleMicToggle}
                    disabled={!isMicSupported}
                    aria-pressed={isListening}
                    className={`relative z-10 inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      isListening
                        ? 'bg-rose-600 text-white hover:bg-rose-700'
                        : 'bg-pink-600 text-white hover:bg-pink-700'
                    }`}
                  >
                    {isMicSupported ? (
                      <>
                        <Mic className="h-4 w-4" aria-hidden="true" />
                        <span>{isListening ? 'Listening... (停止)' : 'Tap to Speak (開始說話)'}</span>
                      </>
                    ) : (
                      <>
                        <MicOff className="h-4 w-4" aria-hidden="true" />
                        <span>Mic Unavailable</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Recognized Speech / Editable Text Input */}
                <input
                  id="student-voice-input"
                  type="text"
                  value={answerInput}
                  onChange={(e) => {
                    setAnswerInput(e.target.value);
                    if (inlineFeedback) setInlineFeedback(null);
                  }}
                  placeholder={
                    isListening
                      ? 'Listening to your voice...'
                      : `例如：${currentQuestion.sampleAnswer}`
                  }
                  className="flex-1 min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-200"
                />

                {/* Submit Answer Button */}
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Check Answer</span>
                </button>
              </div>

              {/* Microphone or Answer Validation Feedback */}
              {(micError || inlineFeedback) && (
                <div
                  role="status"
                  className="mt-3 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
                >
                  <AlertCircle
                    className="h-5 w-5 shrink-0 text-amber-600 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    {micError ? (
                      <p className="font-medium">{micError}</p>
                    ) : inlineFeedback ? (
                      <>
                        <p className="font-semibold">{inlineFeedback.en}</p>
                        <p className="mt-0.5 text-amber-800">{inlineFeedback.zh}</p>
                      </>
                    ) : null}
                  </div>
                </div>
              )}
            </form>

            {/* Workspace Toolbar */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setSoundEnabled((v) => !v)}
                aria-pressed={soundEnabled}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  soundEnabled
                    ? 'border-sky-200 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                )}
                <span>Voice & Sound: {soundEnabled ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowHints((v) => !v)}
                aria-pressed={showHints}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showHints
                    ? 'border-sky-200 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                <span>Hints (提示): {showHints ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => setRequireFullSentence((v) => !v)}
                aria-pressed={requireFullSentence}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  requireFullSentence
                    ? 'border-sky-200 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-white text-slate-600 hover:text-slate-900'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" aria-hidden="true" />
                <span>
                  Sentence Check: {requireFullSentence ? 'Full Sentence' : 'Flexible'}
                </span>
              </button>
            </div>
          </section>

          {/* Right Rail: Daily Routine Question Checklist */}
          <aside
            aria-label="Daily routine questions list"
            className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="pb-4 border-b border-slate-100">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Daily Routine Talk
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Click any topic to practice with Peppa · 點選題目練習
              </p>
            </div>

            <div className="mt-3 flex flex-col gap-2">
              {CONVERSATION_QUESTIONS.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const savedAnswer = completedAnswers[q.id];
                const isDone = Boolean(savedAnswer);

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => selectQuestion(idx)}
                    className={`w-full text-left rounded-xl border px-3.5 py-3 transition-colors cursor-pointer ${
                      isCurrent
                        ? 'border-pink-300 bg-pink-50/70'
                        : isDone
                        ? 'border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50/70'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-500 shrink-0">
                          {q.indexLabel}.
                        </span>
                        <span className="font-semibold text-sm text-slate-900 truncate">
                          {q.phrase}
                        </span>
                      </div>

                      {isDone ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                          Done
                        </span>
                      ) : isCurrent ? (
                        <span className="text-xs font-semibold text-pink-700 whitespace-nowrap shrink-0">
                          Current
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-1 pl-6 text-xs text-slate-500 truncate">
                      {savedAnswer ? `“${savedAnswer}”` : q.zhPrompt}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </main>

      {/* Fireworks Celebration Modal */}
      <FireworksCanvas
        visible={celebration.visible}
        studentName={studentName}
        spokenAnswer={celebration.spokenAnswer}
        feedbackEn={celebration.feedbackEn}
        feedbackZh={celebration.feedbackZh}
        isFinalQuestion={currentIndex === CONVERSATION_QUESTIONS.length - 1}
        onNext={handleNextQuestion}
        onReplay={handleRestart}
      />
    </div>
  );
}
