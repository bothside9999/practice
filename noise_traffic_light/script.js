const startBtn = document.getElementById('startBtn');
const volLevelSpan = document.getElementById('volLevel');
const sensitivityInput = document.getElementById('sensitivity');
const lights = {
    red: document.getElementById('red'),
    yellow: document.getElementById('yellow'),
    green: document.getElementById('green')
};

let audioContext;
let analyser;
let microphone;
let isRunning = false;
let audioProcessor;

// Warning Sound Oscillator
let warningOscillator = null;
let warningGain = null;

startBtn.addEventListener('click', async () => {
    if (isRunning) return;

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        microphone = audioContext.createMediaStreamSource(stream);
        audioProcessor = audioContext.createScriptProcessor(2048, 1, 1);

        analyser.fftSize = 256;
        microphone.connect(analyser);
        analyser.connect(audioProcessor);
        audioProcessor.connect(audioContext.destination);

        audioProcessor.onaudioprocess = () => {
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            analyser.getByteFrequencyData(dataArray);

            // Calculate average volume
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
                sum += dataArray[i];
            }
            const average = sum / dataArray.length;

            // Normalize volume (0-100 roughly)
            // Typical values might range 0-150 depending on mic
            const volume = Math.min(100, Math.round(average));

            updateUI(volume);
        };

        isRunning = true;
        startBtn.textContent = "👂 듣고 있습니다...";
        startBtn.style.opacity = "0.7";
        startBtn.disabled = true;

    } catch (err) {
        alert('마이크 접근 권한이 필요합니다!');
        console.error(err);
    }
});

function updateUI(volume) {
    volLevelSpan.textContent = volume;

    // Sensitivity logic
    // Slider value (1-100): Higher value = More sensitive (Lower threshold)
    // Threshold calculation:
    // If sensitivity is 50, Red Threshold is ~50.
    // If sensitivity is 100 (Max), Red Threshold is ~10.
    // If sensitivity is 1 (Min), Red Threshold is ~100.

    const sensitivity = parseInt(sensitivityInput.value);
    const redThreshold = 110 - sensitivity; // Invert: Higher sens -> Lower threshold
    const yellowThreshold = redThreshold * 0.6; // Yellow acts as warning zone

    // Reset Lights
    lights.green.classList.remove('active');
    lights.yellow.classList.remove('active');
    lights.red.classList.remove('active');

    // Switch Lights
    if (volume >= redThreshold) {
        lights.red.classList.add('active');
        playWarningSound(true);
    } else if (volume >= yellowThreshold) {
        lights.yellow.classList.add('active');
        playWarningSound(false);
    } else {
        lights.green.classList.add('active');
        playWarningSound(false);
    }
}

// Simple Beep System
function playWarningSound(shouldPlay) {
    if (shouldPlay) {
        if (!warningOscillator) {
            warningOscillator = audioContext.createOscillator();
            warningGain = audioContext.createGain();

            warningOscillator.type = 'sawtooth'; // piercing sound
            warningOscillator.frequency.setValueAtTime(880, audioContext.currentTime); // High pitch notification

            // Pulsing effect
            warningGain.gain.setValueAtTime(0.1, audioContext.currentTime);

            warningOscillator.connect(warningGain);
            warningGain.connect(audioContext.destination);
            warningOscillator.start();
        }
    } else {
        if (warningOscillator) {
            warningOscillator.stop();
            warningOscillator.disconnect();
            warningGain.disconnect();
            warningOscillator = null;
            warningGain = null;
        }
    }
}
