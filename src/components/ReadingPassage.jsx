import { useState, useMemo } from 'react';
import { speak, stopSpeaking, isAudioEnabled } from '../utils/audio';

export default function ReadingPassage({ passage, level, onDone }) {
    const [started, setStarted] = useState(false);
    const [currentWordIndex, setCurrentWordIndex] = useState(-1);
    const isS = level.targetSound === 'S' || level.targetSound === 'S-blends';

    // Build a set of target words (lowercase) for highlighting
    const targetSet = useMemo(() => {
        const set = new Set();
        (passage.targetWords || []).forEach((w) => set.add(w.toLowerCase()));
        return set;
    }, [passage.targetWords]);

    // Split text into word tokens preserving whitespace + punctuation
    const tokens = useMemo(() => {
        return passage.text.split(/(\s+)/).map((token, i) => {
            const cleaned = token.replace(/[^a-zA-Z]/g, '').toLowerCase();
            const isTarget = targetSet.has(cleaned);
            return { id: i, raw: token, cleaned, isTarget, isSpace: /^\s+$/.test(token) };
        });
    }, [passage.text, targetSet]);

    const handleStart = () => {
        setStarted(true);
        if (isAudioEnabled()) {
            speak(`Time to read! ${passage.title}.`);
        }
    };

    const handleReadAloud = () => {
        if (isAudioEnabled()) {
            stopSpeaking();
            speak(passage.text, { rate: 0.82 });
        }
    };

    const handleWordClick = (token) => {
        if (token.isTarget && isAudioEnabled()) {
            speak(token.cleaned, { rate: 0.7 });
        }
    };

    if (!started) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="glass-card p-8 md:p-12 text-center max-w-lg animate-slide-up">
                    <div className="text-6xl mb-4">📖</div>
                    <h2 className="text-3xl font-black bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-2">
                        Reading Time!
                    </h2>
                    <div className="inline-block px-3 py-1 rounded-full bg-purple-900/40 text-purple-300 text-sm font-semibold mb-4">
                        Level {level.id}: {level.title}
                    </div>
                    <p className="text-lg text-gray-300 mb-2">Read the passage below. Words with the <span className={isS ? 'highlight-s' : 'highlight-z'}>{level.targetSound || 'target'}</span> sound will be <span className={isS ? 'highlight-s' : 'highlight-z'}>highlighted</span>!</p>
                    <p className="text-gray-400 text-sm mb-8">Tap any highlighted word to hear it spoken slowly.</p>
                    <button
                        onClick={handleStart}
                        className={`big-button bg-gradient-to-r ${level.color} text-white px-10 py-4 text-xl animate-pulse-glow`}
                    >
                        📖 Start Reading
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            <div className="glass-card p-6 md:p-10 text-center max-w-2xl w-full animate-slide-up">
                {/* Title */}
                <div className="text-4xl mb-2">📖</div>
                <h3 className="text-2xl font-black bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent mb-1">
                    {passage.title}
                </h3>
                <p className="text-sm text-gray-400 mb-6">
                    Read the story. Tap <span className={isS ? 'highlight-s' : 'highlight-z'}>highlighted words</span> to hear them!
                </p>

                {/* Passage text */}
                <div className="glass-card p-6 mb-6 text-left">
                    <p className="text-lg md:text-xl leading-relaxed text-gray-200">
                        {tokens.map((token) => {
                            if (token.isSpace) return <span key={token.id}>{token.raw}</span>;
                            if (token.isTarget) {
                                return (
                                    <span
                                        key={token.id}
                                        onClick={() => handleWordClick(token)}
                                        className={`
                      ${isS ? 'highlight-s' : 'highlight-z'}
                      cursor-pointer hover:underline underline-offset-4 decoration-2
                      transition-all hover:scale-105 inline-block
                    `}
                                        title="Click to hear this word!"
                                    >
                                        {token.raw}
                                    </span>
                                );
                            }
                            return <span key={token.id}>{token.raw}</span>;
                        })}
                    </p>
                </div>

                {/* Controls */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                        onClick={handleReadAloud}
                        className="big-button bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6"
                    >
                        🔊 Read to Me
                    </button>
                    <button
                        onClick={() => { stopSpeaking(); onDone(); }}
                        className={`big-button bg-gradient-to-r ${level.color} text-white px-8 animate-pulse-glow`}
                    >
                        ✅ Done Reading — Start Exercise!
                    </button>
                </div>
            </div>
        </div>
    );
}
