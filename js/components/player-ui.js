// Fonction pour incrémenter les écoutes
async function incrementPlays(trackId) {
    try {
        const response = await fetch(`http://localhost:3001/api/tracks/${trackId}/play`, {
            method: 'POST'
        });
        if (!response.ok) {
            console.error('Erreur compteur écoutes');
        }
    } catch (error) {
        console.error('Erreur incrementPlays:', error);
    }
}

export function renderAudioPlayer(trackId, audioUrl) {
    return `
        <audio id="audio-${trackId}" preload="auto" style="display: none;">
            <source src="${audioUrl}" type="audio/mpeg">
        </audio>
        <div class="audio-player-compact">
            <div class="player-row">
                <button class="play-btn-mini" data-track="${trackId}">
                    <i class="fas fa-play"></i>
                </button>
                <div class="progress-mini" data-track="${trackId}">
                    <div class="progress-bg">
                        <div class="progress-fill" id="progress-${trackId}"></div>
                    </div>
                </div>
                <div class="time-mini">
                    <span class="time-current" id="current-${trackId}">0:00</span> / 
                    <span class="time-duration" id="duration-${trackId}">0:00</span>
                </div>
                <div class="volume-control">
                    <button class="volume-btn" data-track="${trackId}">
                        <i class="fas fa-volume-up"></i>
                    </button>
                    <input type="range" class="volume-slider" data-track="${trackId}" min="0" max="1" step="0.01" value="0.7">
                </div>
            </div>
        </div>
    `;
}

export function initAudioPlayerOnCard(card, trackId, audioUrl) {
    const audio = card.querySelector(`#audio-${trackId}`);
    const playBtn = card.querySelector(`.play-btn-mini[data-track="${trackId}"]`);
    const progressFill = card.querySelector(`#progress-${trackId}`);
    const progressContainer = card.querySelector(`.progress-mini[data-track="${trackId}"]`);
    const currentTimeSpan = card.querySelector(`#current-${trackId}`);
    const durationSpan = card.querySelector(`#duration-${trackId}`);
    const volumeBtn = card.querySelector(`.volume-btn[data-track="${trackId}"]`);
    const volumeSlider = card.querySelector(`.volume-slider[data-track="${trackId}"]`);
    
    if (!audio) return;
    
    audio.src = audioUrl;
    audio.preload = 'auto';
    audio.load();
    
    let isLoading = true;
    let playCounted = false;
    let totalDuration = 0;
    let accumulatedTime = 0;
    let lastUpdateTime = 0;
    
    let loadingTimeout = setTimeout(() => {
        if (isLoading && durationSpan && (!durationSpan.textContent || durationSpan.textContent === '0:00')) {
            const timeSpan = card.querySelector('.time-mini');
            if (timeSpan && !timeSpan.querySelector('.loading-indicator')) {
                const indicator = document.createElement('span');
                indicator.className = 'loading-indicator';
                indicator.innerHTML = '<i class="fas fa-spinner fa-pulse"></i>';
                timeSpan.appendChild(indicator);
            }
        }
    }, 500);
    
    if (volumeSlider) audio.volume = parseFloat(volumeSlider.value);
    
    function formatTime(seconds) {
        if (!seconds || isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return mins + ':' + (secs < 10 ? '0' : '') + secs;
    }
    
    function updateProgress() {
        if (audio.duration && !isNaN(audio.duration) && audio.duration > 0) {
            totalDuration = audio.duration;
            const percent = (audio.currentTime / totalDuration) * 100;
            if (progressFill) progressFill.style.width = percent + '%';
            if (currentTimeSpan) currentTimeSpan.textContent = formatTime(audio.currentTime);
            
            // Calculer le temps écouté de manière progressive
            const now = Date.now();
            if (lastUpdateTime > 0 && !audio.paused) {
                const elapsed = (now - lastUpdateTime) / 1000;
                if (elapsed > 0 && elapsed < 5) { // Éviter les sauts trop grands
                    accumulatedTime += elapsed;
                }
            }
            lastUpdateTime = now;
            
            // Vérifier si 50% du morceau a été écouté
            if (!playCounted && accumulatedTime >= totalDuration * 0.5) {
                playCounted = true;
                incrementPlays(trackId);
                
                // Mettre à jour l'affichage du compteur dans la carte
                const playsSpan = card.querySelector('.minimal-stats span:first-child');
                if (playsSpan) {
                    const currentPlays = parseInt(playsSpan.textContent) || 0;
                    playsSpan.innerHTML = `<i class="fas fa-play"></i> ${currentPlays + 1}`;
                }
            }
            
            if (isLoading) {
                isLoading = false;
                clearTimeout(loadingTimeout);
                const indicator = card.querySelector('.loading-indicator');
                if (indicator) indicator.remove();
            }
        }
    }
    
    if (playBtn) {
        playBtn.onclick = () => {
            if (audio.paused) {
                document.querySelectorAll('audio').forEach(otherAudio => {
                    if (otherAudio !== audio && !otherAudio.paused) {
                        otherAudio.pause();
                        const otherBtn = document.querySelector(`.play-btn-mini[data-track="${otherAudio.id.split('-')[1]}"]`);
                        if (otherBtn) otherBtn.innerHTML = '<i class="fas fa-play"></i>';
                    }
                });
                audio.play();
                playBtn.innerHTML = '<i class="fas fa-pause"></i>';
                lastUpdateTime = Date.now();
            } else {
                audio.pause();
                playBtn.innerHTML = '<i class="fas fa-play"></i>';
            }
        };
    }
    
    if (progressContainer) {
        progressContainer.onclick = (e) => {
            const rect = progressContainer.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            if (audio.duration) {
                audio.currentTime = percent * audio.duration;
                updateProgress();
            }
        };
    }
    
    if (volumeSlider) {
        volumeSlider.oninput = (e) => {
            audio.volume = parseFloat(e.target.value);
            if (volumeBtn) {
                if (audio.volume === 0) volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
                else volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
            }
        };
    }
    
    if (volumeBtn) {
        volumeBtn.onclick = () => {
            if (audio.volume > 0) {
                audio.dataset.prevVolume = audio.volume;
                audio.volume = 0;
                if (volumeSlider) volumeSlider.value = 0;
                volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
            } else {
                const prev = parseFloat(audio.dataset.prevVolume) || 0.7;
                audio.volume = prev;
                if (volumeSlider) volumeSlider.value = prev;
                volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
            }
        };
    }
    
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', () => {
        isLoading = false;
        clearTimeout(loadingTimeout);
        const indicator = card.querySelector('.loading-indicator');
        if (indicator) indicator.remove();
        if (durationSpan) durationSpan.textContent = formatTime(audio.duration);
        totalDuration = audio.duration;
    });
    audio.addEventListener('ended', () => {
        if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i>';
        if (progressFill) progressFill.style.width = '0%';
        if (currentTimeSpan) currentTimeSpan.textContent = '0:00';
        // Réinitialiser pour la prochaine lecture
        playCounted = false;
        accumulatedTime = 0;
    });
    audio.addEventListener('error', (e) => {
        console.error('Erreur audio:', e);
        if (playBtn) playBtn.innerHTML = '<i class="fas fa-play"></i>';
        isLoading = false;
        clearTimeout(loadingTimeout);
        const indicator = card.querySelector('.loading-indicator');
        if (indicator) indicator.remove();
    });
}