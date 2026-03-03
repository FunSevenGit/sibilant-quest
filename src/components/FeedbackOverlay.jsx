import { useState, useEffect } from 'react';
import { speakFeedback } from '../utils/audio';

export default function FeedbackOverlay({ type, message, onDone }) {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        // Speak feedback aloud
        speakFeedback(type === 'correct' ? 'correct' : 'wrong');

        const timer = setTimeout(() => {
            setVisible(false);
            if (onDone) onDone();
        }, 1800);
        return () => clearTimeout(timer);
    }, [onDone, type]);

    if (!visible) return null;

    if (type === 'correct') {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
                {/* Sparkles */}
                {[...Array(12)].map((_, i) => (
                    <div
                        key={i}
                        className="absolute text-3xl animate-sparkle"
                        style={{
                            left: `${15 + Math.random() * 70}%`,
                            top: `${15 + Math.random() * 70}%`,
                            animationDelay: `${Math.random() * 0.5}s`,
                        }}
                    >
                        {['✨', '⭐', '🌟', '💚', '⚡'][i % 5]}
                    </div>
                ))}
                <div className="animate-bounce-in text-center">
                    <div className="text-7xl mb-4">⚡</div>
                    <div className="text-4xl font-black text-green-400 drop-shadow-lg" style={{ textShadow: '0 0 30px rgba(16,185,129,0.6)' }}>
                        {message || 'ELECTRIC!'}
                    </div>
                    <div className="text-xl text-green-300 mt-2 font-semibold">Great job! 🎉</div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
            <div className="animate-bounce-in text-center">
                <div className="text-6xl mb-4 animate-wiggle">🤔</div>
                <div className="text-3xl font-bold text-amber-400" style={{ textShadow: '0 0 20px rgba(245,158,11,0.4)' }}>
                    {message || 'Almost! Try again!'}
                </div>
                <div className="text-lg text-amber-300 mt-2">You've got this! 💪</div>
            </div>
        </div>
    );
}
