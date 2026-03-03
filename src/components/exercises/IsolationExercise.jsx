import { useState, useEffect, useRef, useCallback } from 'react';
import FeedbackOverlay from '../FeedbackOverlay';
import { speak, stopSpeaking } from '../../utils/audio';

export default function IsolationExercise({ level, onComplete }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [holding, setHolding] = useState(false);
    const [progress, setProgress] = useState(0);
    const [showFeedback, setShowFeedback] = useState(null);
    const intervalRef = useRef(null);
    const items = level.items;
    const current = items[currentIndex];
    const isS = level.targetSound === 'S';

    // Read the prompt aloud when it changes
    useEffect(() => {
        speak(current.prompt);
        return () => stopSpeaking();
    }, [current.prompt]);

    const startHold = useCallback(() => {
        stopSpeaking();
        setHolding(true);
        setProgress(0);
        const duration = current.duration * 1000;
        const step = 50;
        let elapsed = 0;
        intervalRef.current = setInterval(() => {
            elapsed += step;
            const pct = Math.min((elapsed / duration) * 100, 100);
            setProgress(pct);
            if (pct >= 100) {
                clearInterval(intervalRef.current);
                setHolding(false);
                setShowFeedback('correct');
            }
        }, step);
    }, [current]);

    const stopHold = useCallback(() => {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setHolding(false);
        if (progress < 100) {
            setProgress(0);
        }
    }, [progress]);

    useEffect(() => {
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

    const handleFeedbackDone = () => {
        setShowFeedback(null);
        setProgress(0);
        const next = currentIndex + 1;
        if (next >= items.length) {
            onComplete(items.length, items.length);
        } else {
            setCurrentIndex(next);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            {showFeedback && <FeedbackOverlay type={showFeedback} onDone={handleFeedbackDone} />}

            <div className="glass-card p-8 md:p-12 text-center max-w-lg w-full animate-slide-up">
                {/* Progress dots */}
                <div className="flex justify-center gap-2 mb-6">
                    {items.map((_, i) => (
                        <div
                            key={i}
                            className={`w-3 h-3 rounded-full transition-all ${i < currentIndex ? 'bg-green-500' : i === currentIndex ? `bg-gradient-to-r ${level.color} scale-125` : 'bg-gray-600'
                                }`}
                        />
                    ))}
                </div>

                {/* Big character */}
                <div className="text-8xl mb-6 animate-float">{isS ? '🐍' : '🐝'}</div>

                {/* Prompt */}
                <p className="text-xl md:text-2xl font-bold text-white mb-8 leading-relaxed">{current.prompt}</p>

                {/* Sound display */}
                <div className={`text-5xl font-black mb-6 animate-electric ${isS ? 'text-cyan-400' : 'text-amber-400'}`}>
                    {holding ? (isS ? 'SSSSSSS...' : 'ZZZZZZZ...') : (isS ? 'S' : 'Z')}
                </div>

                {/* Meter */}
                <div className="w-full h-6 bg-gray-800 rounded-full overflow-hidden mb-6 border border-gray-700">
                    <div
                        className={`h-full rounded-full transition-all duration-100 bg-gradient-to-r ${level.color}`}
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Hold button */}
                <button
                    onMouseDown={startHold}
                    onMouseUp={stopHold}
                    onMouseLeave={stopHold}
                    onTouchStart={startHold}
                    onTouchEnd={stopHold}
                    className={`
            big-button text-2xl px-12 py-6 text-white
            bg-gradient-to-r ${level.color}
            ${holding ? 'scale-95 brightness-125' : ''}
            shadow-lg transition-all
          `}
                    style={holding ? { boxShadow: `0 0 40px ${isS ? 'rgba(34,211,238,0.6)' : 'rgba(245,158,11,0.6)'}` } : {}}
                >
                    {holding ? (isS ? '🐍 HISSING...' : '🐝 BUZZING...') : `Hold to ${isS ? 'Hiss' : 'Buzz'}!`}
                </button>

                <p className="text-sm text-gray-500 mt-4">Hold the button for {current.duration} seconds!</p>
            </div>
        </div>
    );
}
