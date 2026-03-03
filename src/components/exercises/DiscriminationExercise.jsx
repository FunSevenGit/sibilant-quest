import { useState, useCallback, useEffect } from 'react';
import FeedbackOverlay from '../FeedbackOverlay';
import { speak, stopSpeaking } from '../../utils/audio';

export default function DiscriminationExercise({ level, onComplete }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showFeedback, setShowFeedback] = useState(null);
    const [feedbackMsg, setFeedbackMsg] = useState('');
    const [selectedSound, setSelectedSound] = useState(null);

    const items = level.items;
    const current = items[currentIndex];

    // Read the sentence aloud
    useEffect(() => {
        speak(current.sentence);
        return () => stopSpeaking();
    }, [current.sentence]);

    const handlePick = useCallback((sound) => {
        setSelectedSound(sound);
        if (sound === current.sound) {
            setScore(s => s + 1);
            setFeedbackMsg('🏆 SOUND MASTER!');
            setShowFeedback('correct');
        } else {
            setFeedbackMsg(`That's actually the "${current.sound}" sound!`);
            setShowFeedback('wrong');
        }
    }, [current]);

    const handleFeedbackDone = () => {
        setShowFeedback(null);
        setSelectedSound(null);
        const next = currentIndex + 1;
        if (next >= items.length) {
            onComplete(score, items.length);
        } else {
            setCurrentIndex(next);
        }
    };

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
                                className={`w-3 h-3 rounded-full ${i < currentIndex ? 'bg-green-500' : i === currentIndex ? 'bg-amber-500 scale-125' : 'bg-gray-600'
                                    }`}
                            />
                        ))}
                    </div>
                    <div className="text-sm text-gray-400 font-semibold">Score: {score}/{items.length}</div>
                </div>

                {/* Trophy + title */}
                <div className="text-6xl mb-2">🏆</div>
                <h3 className="text-xl font-bold text-amber-300 mb-2">THE FINAL BOSS!</h3>
                <p className="text-gray-400 mb-6">Does the highlighted word use an S or Z sound?</p>

                {/* Replay button */}
                <button
                    onClick={() => speak(current.sentence)}
                    className="text-sm text-cyan-400 hover:text-cyan-300 underline mb-4"
                >
                    🔊 Hear it again
                </button>

                {/* Sentence with highlighted word */}
                <div className="glass-card p-6 mb-8">
                    <p className="text-xl md:text-2xl font-semibold text-white leading-relaxed">
                        {current.sentence.split(current.word).map((part, i, arr) => (
                            <span key={i}>
                                {part}
                                {i < arr.length - 1 && (
                                    <span className={`font-black text-2xl md:text-3xl ${current.sound === 'S' ? 'highlight-s' : 'highlight-z'} underline decoration-4 underline-offset-4`}>
                                        {current.word}
                                    </span>
                                )}
                            </span>
                        ))}
                    </p>
                </div>

                {/* S or Z buttons */}
                <div className="flex justify-center gap-6">
                    <button
                        onClick={() => !selectedSound && handlePick('S')}
                        disabled={!!selectedSound}
                        className={`
              big-button w-36 h-36 text-5xl font-black rounded-3xl transition-all flex flex-col items-center justify-center
              ${selectedSound === 'S' && current.sound === 'S' ? 'bg-green-600 text-white scale-110' : ''}
              ${selectedSound === 'S' && current.sound !== 'S' ? 'bg-red-600/50 text-white animate-shake' : ''}
              ${!selectedSound ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/30' : ''}
              ${selectedSound && selectedSound !== 'S' ? 'opacity-50' : ''}
            `}
                    >
                        <span>S</span>
                        <span className="text-lg">🐍</span>
                    </button>

                    <button
                        onClick={() => !selectedSound && handlePick('Z')}
                        disabled={!!selectedSound}
                        className={`
              big-button w-36 h-36 text-5xl font-black rounded-3xl transition-all flex flex-col items-center justify-center
              ${selectedSound === 'Z' && current.sound === 'Z' ? 'bg-green-600 text-white scale-110' : ''}
              ${selectedSound === 'Z' && current.sound !== 'Z' ? 'bg-red-600/50 text-white animate-shake' : ''}
              ${!selectedSound ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white hover:scale-105 hover:shadow-lg hover:shadow-amber-500/30' : ''}
              ${selectedSound && selectedSound !== 'Z' ? 'opacity-50' : ''}
            `}
                    >
                        <span>Z</span>
                        <span className="text-lg">🐝</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
