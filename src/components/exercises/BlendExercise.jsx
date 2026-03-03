import { useState, useCallback, useEffect } from 'react';
import FeedbackOverlay from '../FeedbackOverlay';
import { speak, speakWord, stopSpeaking } from '../../utils/audio';

export default function BlendExercise({ level, onComplete }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [showFeedback, setShowFeedback] = useState(null);
    const [feedbackMsg, setFeedbackMsg] = useState('');
    const [selectedBlend, setSelectedBlend] = useState(null);
    const [showSentence, setShowSentence] = useState(false);

    const items = level.items;
    const current = items[currentIndex];
    const blendOptions = ['ST', 'SP', 'SL', 'SN', 'SM', 'STR', 'SQ'];

    // Speak the word aloud
    useEffect(() => {
        speak(`What blend does the word ${current.word} start with?`);
        return () => stopSpeaking();
    }, [current.word]);

    const handleBlendPick = useCallback((blend) => {
        setSelectedBlend(blend);
        if (blend === current.blend) {
            setScore(s => s + 1);
            setFeedbackMsg('⚡ PILLOW POWER!');
            setShowFeedback('correct');
        } else {
            setFeedbackMsg(`That word starts with "${current.blend}"!`);
            setShowFeedback('wrong');
        }
    }, [current]);

    const handleFeedbackDone = () => {
        setShowFeedback(null);
        setSelectedBlend(null);
        setShowSentence(false);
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
                                className={`w-3 h-3 rounded-full ${i < currentIndex ? 'bg-green-500' : i === currentIndex ? 'bg-indigo-500 scale-125' : 'bg-gray-600'
                                    }`}
                            />
                        ))}
                    </div>
                    <div className="text-sm text-gray-400 font-semibold">Score: {score}/{items.length}</div>
                </div>

                {/* Pillow fight scene */}
                <div className="text-6xl mb-2 animate-wiggle">🛏️💥</div>
                <h3 className="text-lg font-bold text-purple-300 mb-6">PILLOW FIGHT! What blend does this word start with?</h3>

                {/* Word display */}
                <div className="glass-card p-6 mb-4">
                    <div className="text-4xl font-black text-white mb-2">
                        <span className="text-cyan-400">{current.blend.toLowerCase()}</span>
                        {current.word.slice(current.blend.length).toLowerCase()}
                    </div>
                    <div className="text-3xl mt-2">{current.emoji}</div>
                </div>

                {/* Toggle sentence */}
                <button
                    onClick={() => { setShowSentence(!showSentence); if (!showSentence) speak(current.sentence); }}
                    className="text-sm text-purple-400 hover:text-purple-300 underline mb-4 block mx-auto"
                >
                    {showSentence ? 'Hide sentence' : '📖 See it in a sentence'}
                </button>

                {showSentence && (
                    <div className="glass-card p-3 mb-4 animate-slide-up">
                        <p className="text-amber-300 text-sm italic">"{current.sentence}"</p>
                    </div>
                )}

                {/* Blend options */}
                <div className="flex flex-wrap justify-center gap-3">
                    {blendOptions.map((blend) => (
                        <button
                            key={blend}
                            onClick={() => !selectedBlend && handleBlendPick(blend)}
                            disabled={!!selectedBlend}
                            className={`
                big-button px-5 py-3 text-lg font-black rounded-2xl transition-all
                ${selectedBlend === blend && blend === current.blend ? 'bg-green-600 text-white scale-110' : ''}
                ${selectedBlend === blend && blend !== current.blend ? 'bg-red-600/50 text-white animate-shake' : ''}
                ${selectedBlend && blend === current.blend && selectedBlend !== blend ? 'bg-green-600/30 border-2 border-green-500 text-green-300' : ''}
                ${!selectedBlend ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:scale-105' : ''}
              `}
                        >
                            {blend}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
