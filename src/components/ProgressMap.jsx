import { LEVELS } from '../data/levelData';
import { speak } from '../utils/audio';
import { useEffect } from 'react';

export default function ProgressMap({ completedLevels, onSelectLevel }) {
    useEffect(() => {
        speak('Welcome to Sibilant Quest! Pick any level to start!');
    }, []);

    const getNodeStatus = (id) => {
        if (completedLevels.has(id)) return 'complete';
        return 'unlocked';
    };

    return (
        <div className="min-h-screen flex flex-col items-center py-8 px-4">
            {/* Header */}
            <div className="text-center mb-8 animate-slide-up">
                <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-400 bg-clip-text text-transparent mb-2">
                    SibilantQuest
                </h1>
                <p className="text-lg text-gray-400">Master the S & Z sounds! 🐍⚡🐝</p>
                <div className="mt-3 inline-block px-4 py-1 rounded-full bg-purple-900/40 text-purple-300 text-sm font-semibold">
                    {completedLevels.size} / {LEVELS.length} Levels Complete
                </div>
            </div>

            {/* Map trail */}
            <div className="relative flex flex-col items-center gap-2 max-w-sm w-full">
                {LEVELS.slice().reverse().map((level, idx) => {
                    const status = getNodeStatus(level.id);
                    const isEven = level.id % 2 === 0;

                    return (
                        <div key={level.id} className="w-full flex flex-col items-center">
                            {/* Connector */}
                            {idx > 0 && (
                                <div className="trail-connector h-8 rounded-full" />
                            )}

                            {/* Node */}
                            <button
                                onClick={() => onSelectLevel(level.id)}
                                className="level-node relative w-full max-w-xs"
                            >
                                <div
                                    className={`
                    glass-card p-4 flex items-center gap-4 transition-all
                    ${status === 'complete' ? 'border-green-500/40 bg-green-900/20' : 'border-purple-400/20 hover:border-purple-400/40'}
                    ${isEven ? 'ml-8' : 'mr-8'}
                  `}
                                >
                                    {/* Level number bubble */}
                                    <div
                                        className={`
                      w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-black shrink-0
                      ${status === 'complete' ? 'bg-green-600' : `bg-gradient-to-br ${level.color}`}
                    `}
                                    >
                                        {status === 'complete' ? '✅' : level.emoji}
                                    </div>

                                    {/* Info */}
                                    <div className="text-left min-w-0">
                                        <div className="text-xs text-gray-400 font-semibold">{level.theme}</div>
                                        <div className="text-base font-bold truncate text-white">
                                            Level {level.id}: {level.title}
                                        </div>
                                        <div className="text-xs text-gray-400">{level.focus}</div>
                                    </div>
                                </div>
                            </button>
                        </div>
                    );
                })}
            </div>

            {/* Footer */}
            <div className="mt-8 text-center text-gray-500 text-sm">
                <p>🔊 Audio is enabled — your browser will read instructions aloud!</p>
            </div>
        </div>
    );
}
