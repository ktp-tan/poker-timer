const timeDisplay = document.getElementById('time');
const appContainer = document.getElementById('app');
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const cancelBtn = document.getElementById('cancel-btn');
const saveBtn = document.getElementById('save-btn');
const secondsInput = document.getElementById('seconds');

// Application State
let totalSeconds = 30; // default 30 seconds
let currentSeconds = totalSeconds;
let lastTimestamp = null;
let animationFrameId = null;
let isRunning = false;

// Format time as just seconds
function formatTime(seconds) {
    return Math.floor(seconds).toString();
}

// Update the display text and CSS classes based on time left
function updateDisplay() {
    timeDisplay.textContent = formatTime(currentSeconds);
    
    // Warning state (< 10s)
    if (currentSeconds <= 10 && currentSeconds > 0) {
        timeDisplay.classList.add('warning');
        timeDisplay.classList.remove('finished');
    } 
    // Finished state (0s)
    else if (currentSeconds <= 0) {
        timeDisplay.classList.remove('warning');
        timeDisplay.classList.add('finished');
    } 
    // Normal state
    else {
        timeDisplay.classList.remove('warning', 'finished');
    }
}

// Tick function for precise timing using requestAnimationFrame
function tick(timestamp) {
    if (!lastTimestamp) {
        lastTimestamp = timestamp;
    }

    const elapsed = timestamp - lastTimestamp;

    // Update every 1000ms (1 second)
    if (elapsed >= 1000) {
        if (currentSeconds > 0) {
            currentSeconds--;
            updateDisplay();
        } else {
            // Timer has finished
            isRunning = false;
            cancelAnimationFrame(animationFrameId);
            return;
        }
        
        // Adjust for slight overshoots in requestAnimationFrame
        lastTimestamp = timestamp - (elapsed % 1000);
    }

    if (isRunning) {
        animationFrameId = requestAnimationFrame(tick);
    }
}

// Start or resume timer
function startTimer() {
    if (isRunning) return;
    
    isRunning = true;
    lastTimestamp = null;
    
    if (currentSeconds > 0) {
        animationFrameId = requestAnimationFrame(tick);
    }
}

// Pause timer
function pauseTimer() {
    isRunning = false;
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

// Reset timer to original duration
function resetTimer() {
    pauseTimer();
    currentSeconds = totalSeconds;
    updateDisplay();
    startTimer();
    
    // Provide visual feedback for tap
    timeDisplay.style.transform = 'scale(1.05)';
    setTimeout(() => {
        timeDisplay.style.transform = '';
    }, 150);
}

// Tap anywhere on the background to reset
appContainer.addEventListener('pointerdown', (e) => {
    // Check if the click is outside modal and settings button
    if (!e.target.closest('#settings-btn') && !e.target.closest('#settings-modal')) {
        resetTimer();
    }
});

// Settings button logic
settingsBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    pauseTimer();
    
    // Populate inputs with current set duration
    secondsInput.value = totalSeconds;
    
    settingsModal.classList.remove('hidden');
});

// Modal Logic: Cancel
cancelBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    settingsModal.classList.add('hidden');
    // Resume timer if there's still time left
    if (currentSeconds > 0) {
        startTimer();
    }
});

// Modal Logic: Save & Start
saveBtn.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    const s = Math.max(1, parseInt(secondsInput.value) || 30);
    
    totalSeconds = s;
    currentSeconds = totalSeconds;
    
    settingsModal.classList.add('hidden');
    updateDisplay();
    startTimer();
});

// Input validation - prevent negatives
secondsInput.addEventListener('input', function() {
    if (this.value < 1) this.value = 1;
});

// Prevent modal clicks from closing it or triggering reset
settingsModal.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
});

// Initial Setup
updateDisplay();
startTimer();
