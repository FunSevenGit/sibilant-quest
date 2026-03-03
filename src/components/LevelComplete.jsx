import { useState, useEffect } from 'react';
import { speak } from '../utils/audio';

const CONFETTI_COLORS = ['#7C3AED', '#22D3EE', '#F59E0B', '#10B981', '#EF4444', '#EC4899', '#8B5CF6'];

export default function LevelComplete({ level, score, total, onNext, onMap }) {
    const [confetti, setConfetti] = useState([]);
    const pct = Math.round((score / total) * 100);
    const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;

    useEffect(() => {
        const pieces = Array.from({ length: 40 }, (_, i) => ({
            id: i,
            left: Math.random() * 100,
            color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            delay: Math.random() * 2,
            size: 6 + Math.random() * 10,
        }));
        setConfetti(pieces);

        // Announce score
        const msg = pct >= 90
            ? `Amazing! You got ${pct} percent! You are a Sound Master!`
            : pct >= 70
                ? `Awesome work! You got ${pct} percent! Keep going!`
                : `Good try! You got ${pct} percent! Practice makes perfect!`;
        speak(`Level complete! ${msg}`);
    }, [pct]);

    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            {/* Confetti */}
            {confetti.map((p) => (
                <div
                    key={p.id}
                    className="confetti-piece rounded-sm"
                    style={{
                        left: `${p.left}%`,
                        backgroundColor: p.color,
                        width: p.size,
                        height: p.size,
                        animationDelay: `${p.delay}s`,
                    }}
                />
            ))}

            <div className="glass-card p-8 md:p-12 text-center animate-bounce-in max-w-md mx-4 relative z-50">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="text-3xl font-black text-white mb-2">Level Complete!</h2>
                <p className="text-lg text-purple-300 mb-4">{level.title}</p>

                {/* Stars */}
                <div className="flex justify-center gap-2 mb-6">
                    {[1, 2, 3].map((s) => (
                        <span
                            key={s}
                            className={`text-4xl transition-all duration-500 ${s <= stars ? 'animate-bounce-in' : 'opacity-20'}`}
                            style={{ animationDelay: `${s * 0.2}s` }}
                        >
                            ⭐
                        </span>
                    ))}
                </div>

                {/* Score */}
                <div className="glass-card p-4 mb-6">
                    <div className="text-5xl font-black text-cyan-400">{pct}%</div>
                    <div className="text-sm text-gray-400 mt-1">{score} out of {total} correct</div>
                </div>

                {/* Encourage */}
                <p className="text-amber-300 font-semibold mb-6">
                    {pct >= 90 ? '🔥 You are a SOUND MASTER!' : pct >= 70 ? '💪 Awesome work! Keep going!' : '🌟 Good try! Practice makes perfect!'}
                </p>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                        onClick={onMap}
                        className="big-button bg-gray-700 hover:bg-gray-600 text-white px-6"
                    >
                        🗺️ Back to Map
                    </button>
                    {level.id < 10 && (
                        <button
                            onClick={onNext}
                            className="big-button bg-gradient-to-r from-purple-600 to-cyan-500 text-white px-6 animate-pulse-glow"
                        >
                            ➡️ Next Level
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
