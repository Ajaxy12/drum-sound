// ============================================
// GLOBAL CONSTANTS AND VARIABLES
// ============================================

// Web Audio API Context
let audioContext;
let audioBuffers = {};
let useGeneratedSounds = {}; // Track which sounds need to be generated

// Sound files mapping
const soundFiles = {
    'w': 'sounds/tom-1.mp3',
    'a': 'sounds/tom-2.mp3',
    's': 'sounds/tom-3.mp3',
    'd': 'sounds/tom-4.mp3',
    'j': 'sounds/snare.mp3',
    'k': 'sounds/open-hihat.mp3',
    'l': 'sounds/kick-bass.mp3',
    'm': 'sounds/crash.mp3',
    'n': 'sounds/clap.mp3'
};

// Visual Console Variables
let consoleDisplay;
let consoleLogs;
const maxConsoleLogs = 10; // Maximum number of logs to display
let verboseConsole = true; // Toggle for verbose browser console output

// ============================================
// FUNCTIONS
// ============================================

// Initialize Web Audio API
function initAudioContext() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        preloadSounds();
    } catch (error) {
        console.error('Web Audio API not supported:', error);
        // Mark all sounds to use generated versions
        Object.keys(soundFiles).forEach(key => {
            useGeneratedSounds[key] = true;
        });
    }
}

// Preload all audio files into buffers
function preloadSounds() {
    Object.keys(soundFiles).forEach(key => {
        loadSound(key, soundFiles[key]);
    });
}

// Load sound file into buffer
function loadSound(key, url) {
    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            return response.arrayBuffer();
        })
        .then(data => audioContext.decodeAudioData(data))
        .then(buffer => {
            audioBuffers[key] = buffer;
            useGeneratedSounds[key] = false;
        })
        .catch(error => {
            // File not found or can't be loaded - use generated sound
            console.log(`Sound file not found for ${key}, using generated sound`);
            useGeneratedSounds[key] = true;
        });
}

// Generate synthetic drum sounds using Web Audio API
function generateDrumSound(key) {
    if (!audioContext) return;

    // Resume audio context if suspended
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    const sampleRate = audioContext.sampleRate;
    let buffer;
    let duration = 0;

    switch (key) {
        case 'w': // Tom 1
            duration = 0.35;
            buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
            generateTom(buffer, 180, 0.35);
            break;
        case 'a': // Tom 2
            duration = 0.35;
            buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
            generateTom(buffer, 140, 0.35);
            break;
        case 's': // Tom 3
            duration = 0.4;
            buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
            generateTom(buffer, 110, 0.4);
            break;
        case 'd': // Tom 4
            duration = 0.4;
            buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
            generateTom(buffer, 90, 0.4);
            break;
        case 'j': // Snare
            duration = 0.2;
            buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
            generateSnare(buffer);
            break;
        case 'k': // Hi-Hat
            duration = 0.1;
            buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
            generateHiHat(buffer);
            break;
        case 'l': // Kick Bass
            duration = 0.3;
            buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
            generateKick(buffer);
            break;
        case 'm': // Crash
            duration = 0.5;
            buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
            generateCrash(buffer);
            break;
        case 'n': // Clap
            duration = 0.2;
            buffer = audioContext.createBuffer(1, sampleRate * duration, sampleRate);
            generateClap(buffer);
            break;
        default:
            return;
    }

    return buffer;
}

// Generate Tom sound
function generateTom(buffer, frequency, duration) {
    const data = buffer.getChannelData(0);
    const sampleRate = buffer.sampleRate;
    for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        // More complex envelope with attack and decay
        const attack = Math.min(1, t * 50);
        const decay = Math.exp(-t * 4);
        const envelope = attack * decay;
        
        // Add harmonics for richer sound
        const fundamental = Math.sin(2 * Math.PI * frequency * t);
        const harmonic2 = Math.sin(2 * Math.PI * frequency * 2 * t) * 0.3;
        const harmonic3 = Math.sin(2 * Math.PI * frequency * 3 * t) * 0.15;
        
        // Add slight pitch bend for more character
        const pitchBend = Math.exp(-t * 8);
        const bentFreq = frequency * (1 + pitchBend * 0.1);
        const bentFundamental = Math.sin(2 * Math.PI * bentFreq * t);
        
        // Combine harmonics with envelope
        data[i] = (bentFundamental + harmonic2 + harmonic3) * envelope * 0.6;
    }
}

// Generate Snare sound
function generateSnare(buffer) {
    const data = buffer.getChannelData(0);
    const sampleRate = buffer.sampleRate;
    for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const noise = (Math.random() * 2 - 1) * 0.5;
        const envelope = Math.exp(-t * 15);
        const tone = Math.sin(2 * Math.PI * 200 * t) * envelope * 0.3;
        data[i] = (noise + tone) * envelope;
    }
}

// Generate Hi-Hat sound
function generateHiHat(buffer) {
    const data = buffer.getChannelData(0);
    const sampleRate = buffer.sampleRate;
    for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const noise = (Math.random() * 2 - 1);
        const envelope = Math.exp(-t * 30);
        data[i] = noise * envelope * 0.3;
    }
}

// Generate Kick Bass sound
function generateKick(buffer) {
    const data = buffer.getChannelData(0);
    const sampleRate = buffer.sampleRate;
    for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        
        // Frequency sweep from high to low for punch
        const startFreq = 80;
        const endFreq = 40;
        const frequency = startFreq * Math.exp(-t * 12) + endFreq;
        
        // Complex envelope with sharp attack and smooth decay
        const attack = Math.min(1, t * 100); // Very fast attack
        const decay = Math.exp(-t * 4); // Smooth decay
        const envelope = attack * decay;
        
        // Fundamental tone with harmonics for richness
        const fundamental = Math.sin(2 * Math.PI * frequency * t);
        const harmonic2 = Math.sin(2 * Math.PI * frequency * 2 * t) * 0.4;
        const harmonic3 = Math.sin(2 * Math.PI * frequency * 3 * t) * 0.2;
        
        // Add subtle noise for punch and attack
        const noise = (Math.random() * 2 - 1) * 0.15;
        const noiseEnvelope = Math.exp(-t * 20); // Noise decays quickly
        
        // Combine all elements
        const tone = (fundamental + harmonic2 + harmonic3) * envelope;
        const punch = noise * noiseEnvelope;
        
        data[i] = (tone + punch) * 0.9;
    }
}

// Generate Crash sound
function generateCrash(buffer) {
    const data = buffer.getChannelData(0);
    const sampleRate = buffer.sampleRate;
    for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const noise = (Math.random() * 2 - 1);
        const envelope = Math.exp(-t * 2);
        const tone = Math.sin(2 * Math.PI * 300 * t) * envelope * 0.2;
        data[i] = (noise + tone) * envelope * 0.4;
    }
}

// Generate Clap sound
function generateClap(buffer) {
    const data = buffer.getChannelData(0);
    const sampleRate = buffer.sampleRate;
    for (let i = 0; i < data.length; i++) {
        const t = i / sampleRate;
        const noise = (Math.random() * 2 - 1);
        const envelope = Math.exp(-t * 10);
        data[i] = noise * envelope * 0.5;
    }
}

// Play sound using Web Audio API (from buffer or generated)
function playSoundWithWebAudio(key) {
    if (!audioContext) {
        playSoundWithHTML5(key);
        return;
    }

    // Resume audio context if suspended
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    let buffer = audioBuffers[key];
    
    // If buffer doesn't exist, generate the sound
    if (!buffer && useGeneratedSounds[key]) {
        buffer = generateDrumSound(key);
    }

    if (buffer) {
        const source = audioContext.createBufferSource();
        const gainNode = audioContext.createGain();
        
        source.buffer = buffer;
        source.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        gainNode.gain.value = 1.0;
        
        source.start(0);
    } else {
        // Final fallback to HTML5 Audio
        playSoundWithHTML5(key);
    }
}

// Play sound using HTML5 Audio API (fallback)
function playSoundWithHTML5(key) {
    if (soundFiles[key]) {
        const audio = new Audio(soundFiles[key]);
        audio.currentTime = 0;
        audio.play().catch(error => {
            // If HTML5 Audio also fails, try generating sound
            if (audioContext) {
                const buffer = generateDrumSound(key);
                if (buffer) {
                    const source = audioContext.createBufferSource();
                    source.buffer = buffer;
                    source.connect(audioContext.destination);
                    source.start(0);
                }
            }
        });
    }
}

// Funktion för ljud
function makeSound(key) {
    // Resume audio context if it's suspended (required by some browsers)
    if (audioContext && audioContext.state === 'suspended') {
        audioContext.resume();
    }

    // Try Web Audio API first (from file or generated)
    if (audioContext) {
        playSoundWithWebAudio(key);
    } else {
        // Fallback to HTML5 Audio
        playSoundWithHTML5(key);
    }
} //END makeSound

// Get sound name for a key - dynamically fetches from data attributes
function getSoundName(key) {
    const button = document.querySelector(`[data-key="${key}"]`);
    if (button) {
        const soundNameElement = button.querySelector('.sound-name');
        if (soundNameElement) {
            return soundNameElement.textContent;
        }
    }
    
    // Fallback mapping
    const soundNames = {
        'w': 'Tom 1',
        'a': 'Tom 2',
        's': 'Tom 3',
        'd': 'Tom 4',
        'j': 'Snare',
        'k': 'Hi-Hat',
        'l': 'Kick Bass',
        'm': 'Crash',
        'n': 'Clap'
    };
    return soundNames[key] || 'Unknown';
}

// Get color for a key (the color it changes to when pressed)
function getKeyColor(key) {
    // Return the gold color (#f8b500) that keys change to when pressed
    return '#f8b500';
}

// Add log to visual console
function addConsoleLog(key) {
    const timestamp = new Date().toLocaleTimeString();
    const soundName = getSoundName(key);
    const keyColor = getKeyColor(key);
    
    // Console log for browser console with styled output - only if verbose is enabled
    if (verboseConsole) {
        console.log(`%c[${timestamp}] Key: ${key.toUpperCase()} - Sound: ${soundName} - Color: ${keyColor}`, 
            `color: #ff6b9d; font-weight: bold; background: rgba(10, 10, 26, 0.8); padding: 2px 5px; border-left: 3px solid ${keyColor};`);
    }
    
    // Visual console - only if element exists
    if (!consoleLogs) return; // Safety check for visual console
    
    const logEntry = document.createElement('div');
    logEntry.className = 'console-log-entry';
    logEntry.innerHTML = `
        <span class="console-time">[${timestamp}]</span>
        <span class="console-key">Key: <strong>${key.toUpperCase()}</strong></span>
        <span class="console-sound">Sound: <strong>${soundName}</strong></span>
        <span class="console-color">Color: <strong style="color: ${keyColor};">${keyColor}</strong></span>
    `;
    
    // Add pulse animation
    logEntry.style.animation = 'consolePulse 0.5s ease-out';
    
    // Add to top of logs
    consoleLogs.insertBefore(logEntry, consoleLogs.firstChild);
    
    // Remove oldest log if we exceed max
    while (consoleLogs.children.length > maxConsoleLogs) {
        consoleLogs.removeChild(consoleLogs.lastChild);
    }
    
    // Show refresh button when logs are added
    updateRefreshButtonVisibility();
}

// Add visual feedback
function buttonAnimation(key) {
    const button = document.querySelector(`[data-key="${key}"]`);
    if (button) {
        button.classList.add('pressed');
        setTimeout(() => {
            button.classList.remove('pressed');
        }, 100);
    }
    
    // Add to visual console
    addConsoleLog(key);
}

// Clear console logs
function clearConsoleLogs() {
    if (consoleLogs) {
        consoleLogs.innerHTML = '';
        updateRefreshButtonVisibility();
        if (verboseConsole) {
            console.log('%cConsole logs cleared', 'color: #f8b500; font-weight: bold;');
        }
    }
}

// Update refresh button visibility based on log count
function updateRefreshButtonVisibility() {
    const refreshBtn = document.getElementById('consoleRefreshBtn');
    if (refreshBtn && consoleLogs) {
        if (consoleLogs.children.length === 0) {
            refreshBtn.style.display = 'none';
        } else {
            refreshBtn.style.display = 'block';
        }
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Initialize console elements
    consoleDisplay = document.getElementById('consoleDisplay');
    consoleLogs = document.getElementById('consoleLogs');
    
    // Console refresh button
    const consoleRefreshBtn = document.getElementById('consoleRefreshBtn');
    if (consoleRefreshBtn) {
        // Hide button initially (no logs yet)
        consoleRefreshBtn.style.display = 'none';
        
        consoleRefreshBtn.addEventListener('click', () => {
            clearConsoleLogs();
        });
    }
    
    // Verbose console toggle
    const verboseToggle = document.getElementById('verboseToggle');
    if (verboseToggle) {
        verboseToggle.addEventListener('change', (e) => {
            verboseConsole = e.target.checked;
            if (verboseConsole) {
                console.log('%cVerbose console logging enabled', 'color: #f8b500; font-weight: bold;');
            } else {
                console.log('%cVerbose console logging disabled', 'color: #ff6b9d; font-weight: bold;');
            }
        });
    }
    
    // Initialize audio context immediately
    initAudioContext();

    // Keyboard event listener
    document.addEventListener('keydown', (event) => {
        const key = event.key.toLowerCase();
        makeSound(key);
        buttonAnimation(key);
    });

    // Button click event listeners
    const drumPads = document.querySelectorAll('.drum-pad');
    drumPads.forEach(pad => {
        pad.addEventListener('click', (event) => {
            event.preventDefault();
            const key = pad.getAttribute('data-key');
            if (key) {
                makeSound(key);
                buttonAnimation(key);
            }
        });
    });
});
