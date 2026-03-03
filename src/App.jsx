import { useState, useEffect, useCallback } from 'react';
import { LEVELS, getLevel } from './data/levelData';
import { stopSpeaking } from './utils/audio';
import ProgressMap from './components/ProgressMap';
import LevelIntro from './components/LevelIntro';
import LevelComplete from './components/LevelComplete';
import AudioToggle from './components/AudioToggle';
import ReadingPassage from './components/ReadingPassage';
import IsolationExercise from './components/exercises/IsolationExercise';
import WordPickExercise from './components/exercises/WordPickExercise';
import FinalSExercise from './components/exercises/FinalSExercise';
import BlendExercise from './components/exercises/BlendExercise';
import DiscriminationExercise from './components/exercises/DiscriminationExercise';

const STORAGE_KEY = 'sibilantquest_progress';

function loadProgress() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return new Set(JSON.parse(saved));
  } catch { }
  return new Set();
}

function saveProgress(completed) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
}

export default function App() {
  // Screens: map → intro → reading → exercise → complete
  const [screen, setScreen] = useState('map');
  const [currentLevelId, setCurrentLevelId] = useState(null);
  const [completedLevels, setCompletedLevels] = useState(loadProgress);
  const [lastScore, setLastScore] = useState({ score: 0, total: 0 });

  useEffect(() => {
    saveProgress(completedLevels);
  }, [completedLevels]);

  const handleSelectLevel = useCallback((id) => {
    stopSpeaking();
    setCurrentLevelId(id);
    setScreen('intro');
  }, []);

  const handleStartReading = useCallback(() => {
    stopSpeaking();
    setScreen('reading');
  }, []);

  const handleStartExercise = useCallback(() => {
    stopSpeaking();
    setScreen('exercise');
  }, []);

  const handleExerciseComplete = useCallback((score, total) => {
    stopSpeaking();
    setLastScore({ score, total });
    setCompletedLevels(prev => {
      const next = new Set(prev);
      next.add(currentLevelId);
      return next;
    });
    setScreen('complete');
  }, [currentLevelId]);

  const handleNextLevel = useCallback(() => {
    stopSpeaking();
    const nextId = currentLevelId + 1;
    if (nextId <= LEVELS.length) {
      setCurrentLevelId(nextId);
      setScreen('intro');
    } else {
      setScreen('map');
    }
  }, [currentLevelId]);

  const handleBackToMap = useCallback(() => {
    stopSpeaking();
    setScreen('map');
    setCurrentLevelId(null);
  }, []);

  const currentLevel = currentLevelId ? getLevel(currentLevelId) : null;

  const renderExercise = () => {
    if (!currentLevel) return null;

    const props = { level: currentLevel, onComplete: handleExerciseComplete };

    switch (currentLevel.exerciseType) {
      case 'isolation':
        return <IsolationExercise {...props} />;
      case 'wordPick':
        return <WordPickExercise {...props} />;
      case 'finalS':
        return <FinalSExercise {...props} />;
      case 'blends':
        return <BlendExercise {...props} />;
      case 'discrimination':
        return <DiscriminationExercise {...props} />;
      default:
        return <WordPickExercise {...props} />;
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* Audio toggle — always visible */}
      <AudioToggle />

      {/* Background decorations */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-10 left-10 text-6xl opacity-5 animate-float">⚡</div>
        <div className="absolute top-1/3 right-10 text-5xl opacity-5 animate-float" style={{ animationDelay: '1s' }}>🐍</div>
        <div className="absolute bottom-20 left-1/4 text-5xl opacity-5 animate-float" style={{ animationDelay: '2s' }}>🐝</div>
        <div className="absolute bottom-10 right-1/4 text-4xl opacity-5 animate-float" style={{ animationDelay: '0.5s' }}>🏔️</div>
      </div>

      {/* Navigation bar when not on map */}
      {screen !== 'map' && (
        <div className="fixed top-0 left-0 z-30 p-4">
          <button
            onClick={handleBackToMap}
            className="glass-card px-4 py-2 text-sm font-semibold text-purple-300 hover:text-white transition-colors flex items-center gap-2"
          >
            ← Back to Map
          </button>
        </div>
      )}

      {/* Screens */}
      {screen === 'map' && (
        <ProgressMap
          completedLevels={completedLevels}
          onSelectLevel={handleSelectLevel}
        />
      )}

      {screen === 'intro' && currentLevel && (
        <LevelIntro level={currentLevel} onStart={handleStartReading} />
      )}

      {screen === 'reading' && currentLevel && currentLevel.readingPassage && (
        <ReadingPassage
          passage={currentLevel.readingPassage}
          level={currentLevel}
          onDone={handleStartExercise}
        />
      )}

      {screen === 'exercise' && renderExercise()}

      {screen === 'complete' && currentLevel && (
        <LevelComplete
          level={currentLevel}
          score={lastScore.score}
          total={lastScore.total}
          onNext={handleNextLevel}
          onMap={handleBackToMap}
        />
      )}
    </div>
  );
}
