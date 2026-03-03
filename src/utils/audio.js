// Text-to-Speech utility using the Web Speech API
// Prioritizes natural-sounding voices (Google, Microsoft Neural, etc.)

const VOICE_RATE = 0.9;
const VOICE_PITCH = 1.05;

let selectedVoice = null;
let audioEnabled = true;

// Load from localStorage
try {
    const saved = localStorage.getItem('sibilantquest_audio');
    if (saved !== null) audioEnabled = saved === 'true';
} catch { }

/**
 * Get/set audio enabled state
 */
export function isAudioEnabled() {
    return audioEnabled;
}

export function setAudioEnabled(enabled) {
    audioEnabled = enabled;
    localStorage.setItem('sibilantquest_audio', String(enabled));
    if (!enabled) stopSpeaking();
}

/**
 * Rank voices by naturalness. Higher = better.
 */
function scoreVoice(voice) {
    const name = voice.name.toLowerCase();
    let score = 0;

    // Strongly prefer Google and Microsoft Neural voices (they sound natural)
    if (name.includes('google')) score += 50;
    if (name.includes('neural')) score += 40;
    if (name.includes('natural')) score += 40;
    if (name.includes('microsoft') && name.includes('online')) score += 35;
    if (name.includes('samantha')) score += 30; // macOS natural voice
    if (name.includes('karen')) score += 28;     // macOS
    if (name.includes('daniel')) score += 28;    // macOS
    if (name.includes('alex')) score += 25;      // macOS high quality
    if (name.includes('premium')) score += 20;
    if (name.includes('enhanced')) score += 15;

    // Prefer English US
    if (voice.lang === 'en-US') score += 10;
    else if (voice.lang.startsWith('en')) score += 5;

    // Penalize obviously robotic voices
    if (name.includes('espeak')) score -= 20;
    if (name.includes('mbrola')) score -= 20;

    return score;
}

function loadVoice() {
    const voices = window.speechSynthesis?.getVoices() || [];
    if (voices.length === 0) return null;

    // Score and sort all English voices
    const englishVoices = voices
        .filter((v) => v.lang.startsWith('en'))
        .map((v) => ({ voice: v, score: scoreVoice(v) }))
        .sort((a, b) => b.score - a.score);

    selectedVoice = englishVoices.length > 0 ? englishVoices[0].voice : voices[0];

    // Log selected voice for debugging
    console.log(
        `🔊 SibilantQuest TTS: Using "${selectedVoice.name}" (${selectedVoice.lang})`,
        englishVoices.slice(0, 5).map((v) => `${v.voice.name}: ${v.score}`)
    );

    return selectedVoice;
}

// Preload voices
if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = loadVoice;
    loadVoice();
}

/**
 * Speak text aloud using the browser's TTS engine.
 */
export function speak(text, options = {}) {
    if (!audioEnabled || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = options.rate ?? VOICE_RATE;
    utterance.pitch = options.pitch ?? VOICE_PITCH;
    utterance.volume = 1;

    const voice = selectedVoice || loadVoice();
    if (voice) utterance.voice = voice;

    if (options.onEnd) {
        utterance.onend = options.onEnd;
    }

    window.speechSynthesis.speak(utterance);
}

/**
 * Stop any currently playing speech.
 */
export function stopSpeaking() {
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
}

/**
 * Speak a word slowly, emphasizing it.
 */
export function speakWord(word) {
    speak(word, { rate: 0.78 });
}

/**
 * Speak an encouraging feedback phrase.
 */
export function speakFeedback(type) {
    const correct = [
        'Great job!',
        'Awesome!',
        'You got it!',
        'Electric!',
        'Amazing!',
        'Super star!',
    ];
    const wrong = [
        'Almost! Try again!',
        'So close! You can do it!',
        'Not quite, give it another shot!',
        'Keep trying, you got this!',
    ];
    const phrases = type === 'correct' ? correct : wrong;
    const phrase = phrases[Math.floor(Math.random() * phrases.length)];
    speak(phrase);
}
