# Retro Sunset 1982 - Synthwave Melody 🎹

An automatic synthwave melody player with seamless looping and speed control.

## 🎯 What We Built

This project is a retro synthwave music player that:
- Automatically plays a 32-second synthwave melody loop
- Uses Web Audio API to generate authentic 80s synthwave sounds
- Features seamless looping with continuous background pads
- Includes speed control slider (0.5x to 2.0x playback speed)
- Provides play/pause and stop controls

## 🚀 How It Works

### Sound Generation

The application uses **Web Audio API** to generate three types of synthwave sounds:

1. **Pads**: Dreamy, warm background chords (sawtooth waves with lowpass filter)
   - Sustain for 36 seconds to overlap seamlessly across loops
   - Soft attack and release for smooth transitions

2. **Lead**: Bright, silky melody lines (sawtooth waves with filter envelope)
   - Dynamic filtering with attack and release
   - Delay effect for depth and space

3. **Bass**: Smooth, deep basslines (square waves with lowpass filter)
   - Punchy attack with smooth decay
   - Follows chord progressions

### Melody Structure

The melody consists of 4 distinct phrases (32 seconds total):

- **Phrase 1 (0-8s)**: Opening theme with flowing notes
- **Phrase 2 (8-16s)**: Variation with different chord progression
- **Phrase 3 (16-24s)**: Ascending pattern building tension
- **Phrase 4 (24-32s)**: Resolution back to beginning for seamless loop

### Seamless Looping

- Pads start at the beginning and last longer than the loop duration
- New pads start while old ones are still playing (overlap)
- Melody ends with notes resolving to the root (C) for smooth transition
- No gaps or abrupt changes between loops

### Speed Control

- Adjustable playback speed from 0.5x to 2.0x
- Speed changes apply to new notes being scheduled
- Already-playing notes continue at their original speed
- New notes automatically sync to the new speed

### Key Components

#### Audio Context and Master Gain
```javascript
let audioContext;
let masterGainNode; // Master gain to control all audio
let isPlaying = false;
let playbackSpeed = 1.0;
let loopStartTime = 0;
let currentNote = 0;
```

#### Note Scheduling
- Uses `requestAnimationFrame` for precise timing
- Schedules notes 500ms ahead for smooth playback
- Handles loop boundaries and note timing dynamically

## 📁 Project Structure

```
retro-synthwave/
├── index.html          # Main HTML structure
├── styles.css          # Retro synthwave styling
└── script.js           # Melody generation and playback
```

## 🎮 Usage

### Controls

- **Play/Pause Button**: Start or pause the melody
- **Stop Button**: Stop all sounds immediately
- **Speed Slider**: Adjust playback speed (0.5x to 2.0x)
- **Speed Display**: Shows current speed (e.g., "1.0x")

### Features

- **Automatic Playback**: Melody starts when you interact with the page
- **Seamless Looping**: Continuous playback with no gaps
- **Speed Control**: Real-time speed adjustment without restarting
- **Visual Feedback**: Animated wave visualizer and gradient background

## 🛠️ Technologies Used

- **HTML5**: Structure and semantic markup
- **CSS3**: Advanced styling with animations and gradients
- **JavaScript (ES6+)**: Web Audio API, real-time audio synthesis
- **Web Audio API**: Oscillators, filters, delays, gain nodes

## 🎨 Visual Design

- **Animated Gradient Background**: Shifts through dark blue/purple tones
- **Neon Pink/Gold Colors**: `#ff6b9d` and `#f8b500`
- **Grid Overlay**: Retro 80s grid pattern
- **Wave Visualizer**: Animated bars that pulse with the music
- **Glowing Effects**: Neon-style glows on controls and text

## 📱 Responsive Design

- **Desktop**: Full layout with all controls visible
- **Mobile**: Optimized spacing and touch-friendly controls
- **Tablet**: Responsive breakpoints for different screen sizes

## 🎵 Musical Details

- **Key**: C Major
- **Tempo**: Variable (adjustable via speed slider)
- **Time Signature**: 4/4
- **Chord Progressions**: C - G - Am - F variations
- **Melody**: Pentatonic-based with smooth voice leading

## 🔧 Browser Compatibility

- Modern browsers with Web Audio API support
- Chrome, Firefox, Safari, Edge (latest versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📝 Notes

- Audio context initializes on first user interaction (browser requirement)
- All sounds are generated in real-time (no audio files needed)
- Master gain node allows instant stop of all audio
- Active oscillators are tracked for proper cleanup

## 🎵 Related Project

See parent directory for the Retro Drum Kit project.

