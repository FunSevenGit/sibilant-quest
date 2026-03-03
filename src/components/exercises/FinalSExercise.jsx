import { useState, useCallback, useEffect } from 'react';
import FeedbackOverlay from '../FeedbackOverlay';
import { speak, speakWord, stopSpeaking } from '../../utils/audio';

export default function FinalSExercise({ level, onComplete }) {
    const [roundIndex, setRoundIndex] = useState(0);
    const [itemIndex, setItemIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [totalAttempts, setTotalAttempts] = useState(0);
    const [showFeedback, setShowFeedback] = useState(null);
    const [feedbackMsg, setFeedbackMsg] = useState('');
    const [selectedOption, setSelectedOption] = useState(null);
    const [sayItDone, setSayItDone] = useState(false);

    const rounds = level.rounds;
    const currentRound = rounds[roundIndex];
    const currentItem = currentRound.items[itemIndex];
    const totalItems = rounds.reduce((sum, r) => sum + r.items.length, 0);

    // Read instructions for each round/item
    useEffect(() => {
        if (currentRound.type === 'wordPick') {
            speak(currentRound.instruction);
        } else if (currentRound.type === 'fillBlank') {
            speak(currentItem.sentence.replace('___', 'blank'));
        } else if (currentRound.type === 'sayIt') {
            speak(`Say the word: ${currentItem.word}. Make the S at the end nice and clear!`);
        }
        return () => stopSpeaking();
    }, [roundIndex, itemIndex, currentRound, currentItem]);

    const advanceItem = useCallback(() => {
        const nextItem = itemIndex + 1;
        if (nextItem >= currentRound.items.length) {
            const nextRound = roundIndex + 1;
            if (nextRound >= rounds.length) {
                onComplete(score, totalItems);
            } else {
                setRoundIndex(nextRound);
                setItemIndex(0);
            }
        } else {
            setItemIndex(nextItem);
        }
        setSelectedOption(null);
        setSayItDone(false);
    }, [itemIndex, roundIndex, currentRound, rounds, score, totalItems, onComplete]);

    const handleFeedbackDone = () => {
        setShowFeedback(null);
        advanceItem();
    };

    // ===== ROUND 1: Word Pick =====
    const handleWordPick = (option) => {
        setSelectedOption(option);
        speakWord(option);
        setTotalAttempts(t => t + 1);
        if (option === currentItem.correct) {
            setScore(s => s + 1);
            setFeedbackMsg('⚡ Yes! That ends with S!');
            setShowFeedback('correct');
        } else {
            setFeedbackMsg(`Not quite! It's "${currentItem.correct}"`);
            setShowFeedback('wrong');
        }
    };

    // ===== ROUND 2: Fill Blank =====
    const handleFillBlank = (option) => {
        setSelectedOption(option);
        speakWord(option);
        setTotalAttempts(t => t + 1);
        if (option === currentItem.correct) {
            setScore(s => s + 1);
            setFeedbackMsg('⚡ Perfect fit!');
            setShowFeedback('correct');
        } else {
            setFeedbackMsg(`Oops! The word is "${currentItem.correct}"`);
            setShowFeedback('wrong');
        }
    };

    // ===== ROUND 3: Say It =====
    const handleSayIt = () => {
        setSayItDone(true);
        setScore(s => s + 1);
        setTotalAttempts(t => t + 1);
        setFeedbackMsg('⚡ Great saying it!');
        setShowFeedback('correct');
    };

    // Progress bar across all rounds
    const completedSoFar = rounds.slice(0, roundIndex).reduce((s, r) => s + r.items.length, 0) + itemIndex;
    const progressPct = (completedSoFar / totalItems) * 100;

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            {showFeedback && <FeedbackOverlay type={showFeedback === 'correct' ? 'correct' : 'wrong'} message={feedbackMsg} onDone={handleFeedbackDone} />}

            <div className="glass-card p-6 md:p-10 text-center max-w-lg w-full animate-slide-up">
                {/* Round indicator */}
                <div className="flex justify-center gap-3 mb-4">
                    {rounds.map((r, i) => (
                        <div
                            key={i}
                            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${i === roundIndex ? 'bg-purple-600 text-white scale-110' : i < roundIndex ? 'bg-green-600/40 text-green-300' : 'bg-gray-700 text-gray-400'
                                }`}
                        >
                            {r.name}
                        </div>
                    ))}
                </div>

                {/* Overall progress bar */}
                <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden mb-6">
                    <div className="h-full bg-gradient-to-r from-violet-500 to-purple-600 rounded-full transition-all duration-300" style={{ width: `${progressPct}%` }} />
                </div>

                {/* Big emoji */}
                <div className="text-6xl mb-4 animate-float">🚌</div>

                {/* Round instruction */}
                <h3 className="text-lg font-bold text-purple-300 mb-2">{currentRound.instruction}</h3>

                {/* Score */}
                <p className="text-sm text-gray-400 mb-6">Score: {score} | Item {completedSoFar + 1} of {totalItems}</p>

                {/* ===== Round 1: Word Pick ===== */}
                {currentRound.type === 'wordPick' && (
                    <div>
                        {currentItem.hint && (
                            <p className="text-amber-300 text-sm mb-4">💡 {currentItem.hint}</p>
                        )}
                        <div className="grid grid-cols-2 gap-4">
                            {currentItem.options.map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => !selectedOption && handleWordPick(opt)}
                                    disabled={!!selectedOption}
                                    className={`
                    big-button w-full py-5 text-lg font-bold rounded-2xl transition-all
                    ${selectedOption === opt && opt === currentItem.correct ? 'bg-green-600 text-white scale-105' : ''}
                    ${selectedOption === opt && opt !== currentItem.correct ? 'bg-red-600/50 text-white animate-shake' : ''}
                    ${selectedOption && opt === currentItem.correct && selectedOption !== opt ? 'bg-green-600/30 text-green-300 border-2 border-green-500' : ''}
                    ${!selectedOption ? 'bg-gradient-to-r from-violet-500 to-purple-600 text-white hover:scale-105' : ''}
                  `}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* ===== Round 2: Fill Blank ===== */}
                {currentRound.type === 'fillBlank' && (
                    <div>
                        <div className="glass-card p-4 mb-6">
                            <p className="text-xl font-semibold text-white leading-relaxed">
                                {currentItem.sentence.replace('___', '______')}
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            {currentItem.options.map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => !selectedOption && handleFillBlank(opt)}
                                    disabled={!!selectedOption}
                                    className={`
                    big-button w-full py-4 text-lg font-bold rounded-2xl transition-all
                    ${selectedOption === opt && opt === currentItem.correct ? 'bg-green-600 text-white scale-105' : ''}
                    ${selectedOption === opt && opt !== currentItem.correct ? 'bg-red-600/50 text-white animate-shake' : ''}
                    ${selectedOption && opt === currentItem.correct && selectedOption !== opt ? 'bg-green-600/30 text-green-300 border-2 border-green-500' : ''}
                    ${!selectedOption ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:scale-105' : ''}
                  `}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* ===== Round 3: Say It Loud ===== */}
                {currentRound.type === 'sayIt' && (
                    <div>
                        <div className="mb-6">
                            <div className="text-6xl font-black mb-2">
                                {currentItem.word.slice(0, -1)}
                                <span className="highlight-s text-7xl">{currentItem.word.slice(-1)}</span>
                            </div>
                            <p className="text-cyan-300 text-lg animate-electric font-semibold">
                                Say it with a clear <span className="text-2xl">S</span> at the end!
                            </p>
                        </div>

                        <div className="glass-card p-3 mb-6">
                            <p className="text-amber-300 text-sm">🤓 Fun fact: {currentItem.funFact}</p>
                        </div>

                        {!sayItDone ? (
                            <button
                                onClick={handleSayIt}
                                className="big-button bg-gradient-to-r from-cyan-500 to-blue-600 text-white px-10 py-5 text-xl animate-pulse-glow"
                            >
                                🔊 I Said It!
                            </button>
                        ) : (
                            <div className="text-green-400 text-xl font-bold">✅ Great job!</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
