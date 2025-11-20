// Web Audio API Context
let audioContext;
let masterGainNode; // Master gain to control all audio
let isPlaying = false;
let playbackSpeed = 1.0;
let scheduledNotes = [];
let nextNoteTime = 0;
let currentNote = 0;
let animationFrameId;
let activeOscillators = []; // Track all active oscillators to stop them
let loopStartTime = 0; // Track when current loop started

// Synthwave melody - extended with longer patterns and flowing phrases
// Designed to loop seamlessly - pads continue across loop boundaries
const melody = [
    // Continuous pads that sustain across loops - longer for seamless overlap
    { time: 0, note: 'C4', type: 'pad', duration: 36 }, // Overlaps into next loop
    { time: 0, note: 'E4', type: 'pad', duration: 36 },
    { time: 0, note: 'G4', type: 'pad', duration: 36 },
    
    // === PHRASE 1: Opening theme (0-8 seconds) ===
    // Main melody - longer, flowing phrases
    { time: 0, note: 'C5', type: 'lead', duration: 1 },
    { time: 1, note: 'E5', type: 'lead', duration: 1 },
    { time: 2, note: 'G5', type: 'lead', duration: 1.5 },
    { time: 3.5, note: 'E5', type: 'lead', duration: 0.75 },
    { time: 4.25, note: 'C5', type: 'lead', duration: 0.75 },
    { time: 5, note: 'A4', type: 'lead', duration: 1.5 },
    { time: 6.5, note: 'F4', type: 'lead', duration: 0.75 },
    { time: 7.25, note: 'A4', type: 'lead', duration: 0.75 },
    
    // Bass line - pattern 1
    { time: 0, note: 'C2', type: 'bass', duration: 1 },
    { time: 1, note: 'C2', type: 'bass', duration: 0.5 },
    { time: 1.5, note: 'G2', type: 'bass', duration: 1 },
    { time: 2.5, note: 'G2', type: 'bass', duration: 0.5 },
    { time: 3, note: 'A2', type: 'bass', duration: 1 },
    { time: 4, note: 'A2', type: 'bass', duration: 0.5 },
    { time: 4.5, note: 'F2', type: 'bass', duration: 1 },
    { time: 5.5, note: 'F2', type: 'bass', duration: 0.5 },
    { time: 6, note: 'C2', type: 'bass', duration: 1 },
    { time: 7, note: 'G2', type: 'bass', duration: 1 },
    
    // === PHRASE 2: Variation (8-16 seconds) ===
    { time: 8, note: 'C5', type: 'lead', duration: 1 },
    { time: 9, note: 'E5', type: 'lead', duration: 1 },
    { time: 10, note: 'G5', type: 'lead', duration: 1.5 },
    { time: 11.5, note: 'B4', type: 'lead', duration: 0.75 },
    { time: 12.25, note: 'D5', type: 'lead', duration: 0.75 },
    { time: 13, note: 'G4', type: 'lead', duration: 1 },
    { time: 14, note: 'B4', type: 'lead', duration: 1 },
    { time: 15, note: 'D5', type: 'lead', duration: 1 },
    
    // Bass line - pattern 2
    { time: 8, note: 'C2', type: 'bass', duration: 1 },
    { time: 9, note: 'C2', type: 'bass', duration: 0.5 },
    { time: 9.5, note: 'G2', type: 'bass', duration: 1 },
    { time: 10.5, note: 'G2', type: 'bass', duration: 0.5 },
    { time: 11, note: 'B2', type: 'bass', duration: 1 },
    { time: 12, note: 'B2', type: 'bass', duration: 0.5 },
    { time: 12.5, note: 'D3', type: 'bass', duration: 1 },
    { time: 13.5, note: 'D3', type: 'bass', duration: 0.5 },
    { time: 14, note: 'G2', type: 'bass', duration: 1 },
    { time: 15, note: 'G2', type: 'bass', duration: 1 },
    
    // === PHRASE 3: Ascending pattern (16-24 seconds) ===
    { time: 16, note: 'C5', type: 'lead', duration: 0.75 },
    { time: 16.75, note: 'D5', type: 'lead', duration: 0.75 },
    { time: 17.5, note: 'E5', type: 'lead', duration: 0.75 },
    { time: 18.25, note: 'G5', type: 'lead', duration: 1.5 },
    { time: 19.75, note: 'E5', type: 'lead', duration: 0.75 },
    { time: 20.5, note: 'C5', type: 'lead', duration: 0.75 },
    { time: 21.25, note: 'A4', type: 'lead', duration: 1 },
    { time: 22.25, note: 'F4', type: 'lead', duration: 0.75 },
    { time: 23, note: 'A4', type: 'lead', duration: 1 },
    
    // Bass line - pattern 3
    { time: 16, note: 'C2', type: 'bass', duration: 1 },
    { time: 17, note: 'D2', type: 'bass', duration: 1 },
    { time: 18, note: 'E2', type: 'bass', duration: 1 },
    { time: 19, note: 'G2', type: 'bass', duration: 1 },
    { time: 20, note: 'E2', type: 'bass', duration: 1 },
    { time: 21, note: 'C2', type: 'bass', duration: 1 },
    { time: 22, note: 'A2', type: 'bass', duration: 1 },
    { time: 23, note: 'F2', type: 'bass', duration: 1 },
    
    // === PHRASE 4: Resolution back to beginning (24-32 seconds) ===
    { time: 24, note: 'C5', type: 'lead', duration: 1.5 },
    { time: 25.5, note: 'E5', type: 'lead', duration: 1 },
    { time: 26.5, note: 'G5', type: 'lead', duration: 2 },
    { time: 28.5, note: 'E5', type: 'lead', duration: 1 },
    { time: 29.5, note: 'C5', type: 'lead', duration: 1 },
    { time: 30.5, note: 'G4', type: 'lead', duration: 1 }, // Resolves down
    { time: 31.5, note: 'C4', type: 'lead', duration: 0.5 }, // Resolves to root for smooth loop
    
    // Bass line - resolution pattern
    { time: 24, note: 'C2', type: 'bass', duration: 1.5 },
    { time: 25.5, note: 'C2', type: 'bass', duration: 0.5 },
    { time: 26, note: 'G2', type: 'bass', duration: 2 },
    { time: 28, note: 'G2', type: 'bass', duration: 1 },
    { time: 29, note: 'C2', type: 'bass', duration: 1.5 },
    { time: 30.5, note: 'C2', type: 'bass', duration: 1.5 }, // Resolves to root for smooth loop
];

const melodyLoopDuration = 32; // Extended loop duration - longer, more complex patterns

// Note frequencies
const noteFrequencies = {
    'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F2': 87.31, 'G2': 98.00, 'A2': 110.00, 'B2': 123.47,
    'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'B3': 246.94,
    'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
    'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
};

// Initialize Web Audio API
function initAudioContext() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create master gain node for controlling all audio
        masterGainNode = audioContext.createGain();
        masterGainNode.connect(audioContext.destination);
        masterGainNode.gain.setValueAtTime(1.0, audioContext.currentTime);
        
        // Don't auto-start - let user click play button
    } catch (error) {
        console.error('Web Audio API not supported:', error);
    }
}

// Create synthwave pad sound (dreamy, warm)
function createPadSound(frequency, duration) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, audioContext.currentTime);
    filter.Q.setValueAtTime(1, audioContext.currentTime);
    
    // Soft attack and release
    const now = audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.15, now + 0.5);
    gainNode.gain.linearRampToValueAtTime(0.1, now + duration - 0.5);
    gainNode.gain.linearRampToValueAtTime(0, now + duration);
    
    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start(now);
    oscillator.stop(now + duration);
}

// Create synthwave lead sound (bright, silky)
function createLeadSound(frequency, duration) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    const delay = audioContext.createDelay();
    const delayGain = audioContext.createGain();
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    
    // Filter with envelope
    filter.type = 'lowpass';
    const now = audioContext.currentTime;
    filter.frequency.setValueAtTime(2000, now);
    filter.frequency.exponentialRampToValueAtTime(4000, now + 0.1);
    filter.frequency.exponentialRampToValueAtTime(2000, now + duration);
    
    // Delay for depth
    delay.delayTime.setValueAtTime(0.1, now);
    delayGain.gain.setValueAtTime(0.3, now);
    
    // Envelope
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.25, now + 0.05);
    gainNode.gain.linearRampToValueAtTime(0.2, now + duration - 0.1);
    gainNode.gain.linearRampToValueAtTime(0, now + duration);
    
    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(audioContext.destination);
    gainNode.connect(audioContext.destination);
    
    oscillator.start(now);
    oscillator.stop(now + duration);
}

// Create synthwave bass sound (smooth, deep)
function createBassSound(frequency, duration) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, audioContext.currentTime);
    filter.Q.setValueAtTime(2, audioContext.currentTime);
    
    const now = audioContext.currentTime;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gainNode.gain.linearRampToValueAtTime(0.25, now + duration - 0.05);
    gainNode.gain.linearRampToValueAtTime(0, now + duration);
    
    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.start(now);
    oscillator.stop(now + duration);
}

// Play a note
function playNote(melodyNote) {
    if (!audioContext || audioContext.state === 'suspended') {
        audioContext.resume();
    }
    
    const frequency = noteFrequencies[melodyNote.note];
    if (!frequency) return;
    
    switch (melodyNote.type) {
        case 'pad':
            createPadSound(frequency, melodyNote.duration / playbackSpeed);
            break;
        case 'lead':
            createLeadSound(frequency, melodyNote.duration / playbackSpeed);
            break;
        case 'bass':
            createBassSound(frequency, melodyNote.duration / playbackSpeed);
            break;
    }
}

// Track scheduled pads to avoid duplicates
let scheduledPads = new Set();

// Schedule notes
function scheduleNotes() {
    if (!isPlaying) return; // Don't schedule if stopped
    
    const currentTime = audioContext.currentTime;
    const lookahead = 0.5; // Schedule notes 500ms ahead for smoother transitions
    
    while (currentNote < melody.length) {
        const note = melody[currentNote];
        
        // Calculate note time relative to current loop start
        const noteTime = loopStartTime + (note.time / playbackSpeed);
        
        // For pads, check if we've already scheduled them for this loop
        if (note.type === 'pad') {
            const loopNumber = Math.floor((currentTime - loopStartTime) / (melodyLoopDuration / playbackSpeed));
            const padId = `${note.note}-${loopNumber}`;
            
            if (scheduledPads.has(padId)) {
                currentNote++;
                continue;
            }
            
            if (noteTime <= currentTime + lookahead) {
                scheduleNoteAtTime(note, noteTime);
                scheduledPads.add(padId);
                currentNote++;
                continue;
            } else {
                break;
            }
        }
        
        // For other notes - adjust timing based on current playback speed
        if (noteTime <= currentTime + lookahead) {
            scheduleNoteAtTime(note, noteTime);
            currentNote++;
        } else {
            break;
        }
    }
    
    // Check if we need to loop
    const loopEndTime = loopStartTime + (melodyLoopDuration / playbackSpeed);
    if (currentTime >= loopEndTime - lookahead) {
        // Reset for next loop
        loopStartTime = loopEndTime;
        currentNote = 0;
        scheduledPads.clear();
    }
}

// Schedule a note to play at a specific time
function scheduleNoteAtTime(melodyNote, scheduleTime) {
    const frequency = noteFrequencies[melodyNote.note];
    if (!frequency) return;
    
    const duration = melodyNote.duration / playbackSpeed;
    
    switch (melodyNote.type) {
        case 'pad':
            schedulePadSound(frequency, duration, scheduleTime);
            break;
        case 'lead':
            scheduleLeadSound(frequency, duration, scheduleTime);
            break;
        case 'bass':
            scheduleBassSound(frequency, duration, scheduleTime);
            break;
    }
}

// Schedule pad sound - designed for seamless looping
function schedulePadSound(frequency, duration, startTime) {
    if (!isPlaying) return; // Don't schedule if stopped
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(frequency, startTime);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, startTime);
    filter.Q.setValueAtTime(1, startTime);
    
    // Smooth fade in, sustain, and fade out for seamless looping
    // Pads fade in slowly, sustain, and fade out slowly so they overlap
    const fadeTime = 2.0; // 2 second fade in/out for smoother transitions
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.12, startTime + fadeTime);
    // Sustain at constant level
    if (duration > fadeTime * 2) {
        gainNode.gain.linearRampToValueAtTime(0.12, startTime + duration - fadeTime);
    }
    gainNode.gain.linearRampToValueAtTime(0, startTime + duration);
    
    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(masterGainNode);
    
    // Track oscillator for stopping
    activeOscillators.push({ oscillator, gainNode, stopTime: startTime + duration });
    
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
    
    // Clean up after it stops
    oscillator.onended = () => {
        const index = activeOscillators.findIndex(o => o.oscillator === oscillator);
        if (index > -1) {
            activeOscillators.splice(index, 1);
        }
    };
}

// Schedule lead sound - longer, more flowing
function scheduleLeadSound(frequency, duration, startTime) {
    if (!isPlaying) return; // Don't schedule if stopped
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    const delay = audioContext.createDelay();
    const delayGain = audioContext.createGain();
    
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(frequency, startTime);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, startTime);
    filter.frequency.exponentialRampToValueAtTime(4000, startTime + 0.15);
    filter.frequency.exponentialRampToValueAtTime(2000, startTime + duration);
    
    delay.delayTime.setValueAtTime(0.15, startTime);
    delayGain.gain.setValueAtTime(0.3, startTime);
    
    // Longer attack and release for smoother, more flowing sound
    const attackTime = Math.min(0.1, duration * 0.1);
    const releaseTime = Math.min(0.2, duration * 0.15);
    
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.25, startTime + attackTime);
    gainNode.gain.linearRampToValueAtTime(0.2, startTime + duration - releaseTime);
    gainNode.gain.linearRampToValueAtTime(0, startTime + duration);
    
    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(masterGainNode);
    gainNode.connect(masterGainNode);
    
    // Track oscillator for stopping
    activeOscillators.push({ oscillator, gainNode, stopTime: startTime + duration });
    
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
    
    // Clean up after it stops
    oscillator.onended = () => {
        const index = activeOscillators.findIndex(o => o.oscillator === oscillator);
        if (index > -1) {
            activeOscillators.splice(index, 1);
        }
    };
}

// Schedule bass sound
function scheduleBassSound(frequency, duration, startTime) {
    if (!isPlaying) return; // Don't schedule if stopped
    
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    
    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(frequency, startTime);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, startTime);
    filter.Q.setValueAtTime(2, startTime);
    
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
    gainNode.gain.linearRampToValueAtTime(0.25, startTime + duration - 0.05);
    gainNode.gain.linearRampToValueAtTime(0, startTime + duration);
    
    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(masterGainNode);
    
    // Track oscillator for stopping
    activeOscillators.push({ oscillator, gainNode, stopTime: startTime + duration });
    
    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
    
    // Clean up after it stops
    oscillator.onended = () => {
        const index = activeOscillators.findIndex(o => o.oscillator === oscillator);
        if (index > -1) {
            activeOscillators.splice(index, 1);
        }
    };
}

// Scheduler loop
function scheduler() {
    if (!isPlaying) return;
    
    scheduleNotes();
    
    animationFrameId = requestAnimationFrame(scheduler);
}

// Start melody
function startMelody() {
    if (!audioContext || isPlaying) return; // Prevent multiple instances
    
    isPlaying = true;
    loopStartTime = audioContext.currentTime;
    nextNoteTime = audioContext.currentTime;
    currentNote = 0;
    scheduledPads.clear();
    
    // Resume audio context if suspended
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
    
    scheduler();
}

// Stop melody - actually stops all sounds
function stopMelody() {
    isPlaying = false;
    
    // Cancel animation frame
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    
    // Stop all active oscillators immediately
    const now = audioContext ? audioContext.currentTime : 0;
    activeOscillators.forEach(({ oscillator, gainNode }) => {
        try {
            // Fade out quickly
            gainNode.gain.cancelScheduledValues(now);
            gainNode.gain.setValueAtTime(gainNode.gain.value, now);
            gainNode.gain.linearRampToValueAtTime(0, now + 0.1);
            oscillator.stop(now + 0.1);
        } catch (e) {
            // Oscillator might already be stopped
            try {
                oscillator.stop();
            } catch (e2) {
                // Ignore errors
            }
        }
    });
    
    activeOscillators = [];
    currentNote = 0;
    nextNoteTime = 0;
    loopStartTime = 0;
    scheduledPads.clear();
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Initialize audio context on first user interaction (but don't auto-play)
    const initOnInteraction = () => {
        if (!audioContext) {
            initAudioContext();
        }
        document.removeEventListener('click', initOnInteraction);
        document.removeEventListener('keydown', initOnInteraction);
    };
    
    // Only initialize context, don't auto-start
    document.addEventListener('click', initOnInteraction, { once: true });
    document.addEventListener('keydown', initOnInteraction, { once: true });
    
    // Speed slider - adjust speed dynamically without restarting
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    
    speedSlider.addEventListener('input', (e) => {
        const newSpeed = parseFloat(e.target.value);
        playbackSpeed = newSpeed;
        speedValue.textContent = playbackSpeed.toFixed(1) + 'x';
        
        // Speed change is handled automatically by the scheduler
        // which uses playbackSpeed when calculating note times
    });
    
    // Play/Pause button
    const playPauseBtn = document.getElementById('playPauseBtn');
    playPauseBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!audioContext) {
            initAudioContext();
            // Wait a moment for context to initialize, then start
            setTimeout(() => {
                if (audioContext && !isPlaying) {
                    startMelody();
                    playPauseBtn.textContent = '⏸ Pause';
                }
            }, 50);
            return;
        }
        
        if (isPlaying) {
            stopMelody();
            playPauseBtn.textContent = '▶ Play';
        } else {
            startMelody();
            playPauseBtn.textContent = '⏸ Pause';
        }
    });
    
    // Stop button
    const stopBtn = document.getElementById('stopBtn');
    stopBtn.addEventListener('click', () => {
        stopMelody();
        playPauseBtn.textContent = '▶ Play';
    });
});

