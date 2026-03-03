import { useState, useEffect } from 'react';
import { isAudioEnabled, setAudioEnabled } from '../utils/audio';

export default function AudioToggle() {
    const [enabled, setEnabled] = useState(isAudioEnabled);

    const toggle = () => {
        const next = !enabled;
        setEnabled(next);
        setAudioEnabled(next);
    };

    return (
        <button
            onClick={toggle}
            className={`
        fixed top-4 right-4 z-50 glass-card px-4 py-2 flex items-center gap-2
        text-sm font-semibold transition-all
        ${enabled ? 'text-cyan-300 border-cyan-500/30' : 'text-gray-500 border-gray-600/30'}
      `}
            title={enabled ? 'Turn audio off' : 'Turn audio on'}
        >
            <span className="text-lg">{enabled ? '🔊' : '🔇'}</span>
            <span>{enabled ? 'Audio On' : 'Audio Off'}</span>
        </button>
    );
}
