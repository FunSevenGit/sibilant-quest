import { useState, useCallback, useEffect } from 'react';
import FeedbackOverlay from '../FeedbackOverlay';
import { speak, speakWord, stopSpeaking } from '../../utils/audio';

export default function WordPickExercise({ level, onComplete }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showFeedback, setShowFeedback] = useState(null);
    const [feedbackMsg, setFeedbackMsg] = useState('');
    const [selectedOption, setSelectedOption] = useState(null);
    const [showHint, setShowHint] = useState(false);

    const items = level.items;
    const current = items[currentIndex];
    const isS = level.targetSound === 'S';

    const positionLabel = level.position === 'initial' ? 'starts' : level.position === 'medial' ? 'has in the middle' : 'ends';

    // Read the question aloud
    useEffect(() => {
        speak(`Which word ${positionLabel} with the ${level.targetSound} sound?`);
        return () => stopSpeaking();
    }, [currentIndex, positionLabel, level.targetSound]);

    const handlePick = useCallback((option) => {
        setSelectedOption(option);
        speakWord(option);
        if (option === current.correct) {
            setScore(s => s + 1);
            setFeedbackMsg('⚡ ELECTRIC! ⚡');
            setShowFeedback('correct');
        } else {
            setFeedbackMsg(`Not quite! The answer is "${current.correct}"`);
            setShowFeedback('wrong');
        }
        setShowHint(false);
    }, [current]);

    const handleFeedbackDone = () => {
        setShowFeedback(null);
        setSelectedOption(null);
        const next = currentIndex + 1;
        if (next >= items.length) {
            onComplete(score + (selectedOption === current.correct ? 0 : 0), items.length);
        } else {
            setCurrentIndex(next);
        }
    };

    const positionLabelDisplay = level.position === 'initial' ? 'STARTS' : level.position === 'medial' ? 'has in the MIDDLE' : 'ENDS';

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            {showFeedback && <FeedbackOverlay type={showFeedback === 'correct' ? 'correct' : 'wrong'} message={feedbackMsg} onDone={handleFeedbackDone} />}

            <div className="glass-card p-6 md:p-10 text-center max-w-lg w-full animate-slide-up">
                {/* Progress */}
                <div className="flex justify-between items-center mb-6">
                    <div className="flex gap-1.5">
                        {items.map((_, i) => (
                            <div
                                key={i}
                                className={`w-3 h-3 rounded-full ${i < currentIndex ? 'bg-green-500' : i === currentIndex ? 'bg-purple-500 scale-125' : 'bg-gray-600'
                                    }`}
                            />
                        ))}
                    </div>
                    <div className="text-sm text-gray-400 font-semibold">Score: {score}/{items.length}</div>
                </div>

                {/* Level emoji */}
                <div className="text-6xl mb-4 animate-float">{level.emoji}</div>

                {/* Prompt */}
                <h3 className="text-xl md:text-2xl font-bold mb-2 text-white">
                    Which word <span className={isS ? 'highlight-s' : 'highlight-z'}>{positionLabelDisplay}</span> with the{' '}
                    <span className={isS ? 'highlight-s' : 'highlight-z'}>{level.targetSound}</span> sound?
                </h3>

                <p className="text-sm text-gray-400 mb-8">
                    Question {currentIndex + 1} of {items.length}
                </p>

                {/* Options */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                    {current.options.map((option) => (
                        <button
                            key={option}
                            onClick={() => !selectedOption && handlePick(option)}
                            disabled={!!selectedOption}
                            className={`
                big-button w-full py-5 text-lg font-bold rounded-2xl transition-all
                ${selectedOption === option && option === current.correct ? 'bg-green-600 text-white scale-105' : ''}
                ${selectedOption === option && option !== current.correct ? 'bg-red-600/50 text-white animate-shake' : ''}
                ${selectedOption && option === current.correct && selectedOption !== option ? 'bg-green-600/30 text-green-300 border-2 border-green-500' : ''}
                ${!selectedOption ? `bg-gradient-to-r ${level.color} text-white hover:scale-105 hover:shadow-lg` : ''}
              `}
                        >
                            {option}
                        </button>
                    ))}
                </div>

                {/* Hint */}
                {!showHint && !selectedOption && (
                    <button onClick={() => { setShowHint(true); speak(current.hint); }} className="text-sm text-purple-400 hover:text-purple-300 underline">
                        💡 Need a hint?
                    </button>
                )}
                {showHint && (
                    <div className="glass-card p-3 text-left animate-slide-up">
                        <p className="text-amber-300 text-sm">💡 Hint: {current.hint}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
