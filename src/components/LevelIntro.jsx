import { useEffect } from 'react';
import { speak } from '../utils/audio';

export default function LevelIntro({ level, onStart }) {
    useEffect(() => {
        speak(`Level ${level.id}. ${level.title}. ${level.description}`);
    }, [level]);

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="glass-card p-8 md:p-12 text-center max-w-lg animate-slide-up">
                {/* Theme badge */}
                <div className="inline-block px-4 py-1 rounded-full bg-purple-900/50 text-purple-300 text-sm font-semibold mb-4">
                    {level.theme}
                </div>

                {/* Big emoji */}
                <div className="text-8xl mb-6 animate-float">{level.emoji}</div>

                {/* Title */}
                <h2 className="text-4xl font-black mb-2 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                    Level {level.id}: {level.title}
                </h2>

                {/* Focus */}
                <div className="inline-block px-3 py-1 rounded-full bg-cyan-900/40 text-cyan-300 text-sm font-semibold mb-4">
                    Focus: {level.focus}
                </div>

                {/* Description */}
                <p className="text-lg text-gray-300 leading-relaxed mb-8">{level.description}</p>

                {/* Start button */}
                <button
                    onClick={onStart}
                    className={`big-button bg-gradient-to-r ${level.color} text-white px-10 py-4 text-xl shadow-lg shadow-purple-900/40 animate-pulse-glow`}
                >
                    🚀 Let's Go!
                </button>
            </div>
        </div>
    );
}
