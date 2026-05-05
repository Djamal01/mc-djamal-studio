// ==================== SERVICE LECTEUR AUDIO ====================
import { formatDuration } from '../core/utils.js';

let currentAudio = null;
let currentPlayingCard = null;
let currentTrackId = null;

export function initPlayer(card, audioUrl, trackId) {
    const playBtn = card.querySelector('.play-btn-mini');
    const progressFill = card.querySelector('.progress-fill');
    const progressBg = card.querySelector('.progress-mini');
    const timeCurrent = card.querySelector('.time-current');
    const timeDuration = card.querySelector('.time-duration');
    const playerRow = card.querySelector('.player-row');
    
    let volumeContainer = card.querySelector('.volume-control');
    if (!volumeContainer && playerRow) {
        volumeContainer = document.createElement('div');
        volumeContainer.className = 'volume-control';
        volumeContainer.innerHTML = `
            <button class="volume-btn"><i class="fas fa-volume-up"></i></button>
            <input type="range" min="0" max="1" step="0.01" value="0.7" class="volume-slider">
        `;
        playerRow.appendChild(volumeContainer);
    }
    
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    if (currentPlayingCard) {
        const oldBtn = currentPlayingCard.querySelector('.play-btn-mini');
        if (oldBtn) oldBtn.innerHTML = '<i class="fas fa-play"></i>';
        currentPlayingCard = null;
    }
    
    const audio = new Audio(audioUrl);
    let isPlaying = false;
    let duration = 0;
    let playCounted = false;
    
    audio.volume = 0.7;
    
    const volumeBtn = volumeContainer?.querySelector('.volume-btn');
    const volumeSlider = volumeContainer?.querySelector('.volume-slider');
    
    if (volumeSlider) {
        volumeSlider.value = 0.7;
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
                audio.volume = 0;
                if (volumeSlider) volumeSlider.value = 0;
                volumeBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
            } else {
                audio.volume = 0.7;
                if (volumeSlider) volumeSlider.value = 0.7;
                volumeBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
            }
        };
    }
    
    function updateProgress() {
        if (duration > 0 && isPlaying) {
            const percent = (audio.currentTime / duration) * 100;
            progressFill.style.width = percent + '%';
            if (timeCurrent) timeCurrent.textContent = formatDuration(audio.currentTime);
            
            if (!playCounted && audio.currentTime >= duration * 0.5) {
                playCounted = true;
                fetch(`http://localhost:3001/api/tracks/${trackId}/play`, { method: 'POST' })
                    .catch(err => console.error('Erreur comptage:', err));
            }
        }
    }
    
    playBtn.onclick = (e) => {
        e.stopPropagation();
        if (isPlaying) {
            audio.pause();
            isPlaying = false;
            playBtn.innerHTML = '<i class="fas fa-play"></i>';
            currentAudio = null;
            currentPlayingCard = null;
            localStorage.removeItem('currentPlayingTrackId');
        } else {
            if (currentAudio && currentAudio !== audio) {
                currentAudio.pause();
                if (currentPlayingCard) {
                    const oldBtn = currentPlayingCard.querySelector('.play-btn-mini');
                    if (oldBtn) oldBtn.innerHTML = '<i class="fas fa-play"></i>';
                }
            }
            audio.play().then(() => {
                isPlaying = true;
                playBtn.innerHTML = '<i class="fas fa-pause"></i>';
                currentAudio = audio;
                currentPlayingCard = card;
                localStorage.setItem('currentPlayingTrackId', trackId.toString());
            }).catch(err => {
                console.error('Erreur lecture:', err);
            });
        }
    };
    
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('loadedmetadata', () => {
        duration = audio.duration;
        if (timeDuration) timeDuration.textContent = formatDuration(duration);
        updateProgress();
    });
    audio.addEventListener('ended', () => {
        isPlaying = false;
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        progressFill.style.width = '0%';
        if (timeCurrent) timeCurrent.textContent = '0:00';
        currentAudio = null;
        currentPlayingCard = null;
        localStorage.removeItem('currentPlayingTrackId');
        
        if (!playCounted && duration > 0) {
            playCounted = true;
            fetch(`http://localhost:3001/api/tracks/${trackId}/play`, { method: 'POST' })
                .catch(err => console.error('Erreur comptage:', err));
        }
    });
    audio.addEventListener('error', (e) => {
        console.error('Erreur audio:', e);
        isPlaying = false;
        playBtn.innerHTML = '<i class="fas fa-play"></i>';
        localStorage.removeItem('currentPlayingTrackId');
    });
    
    if (progressBg) {
        progressBg.onclick = (e) => {
            const rect = progressBg.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            if (duration > 0) {
                audio.currentTime = percent * duration;
                updateProgress();
            }
        };
    }
}

export function stopCurrentPlayback() {
    if (currentAudio) {
        currentAudio.pause();
        currentAudio = null;
    }
    if (currentPlayingCard) {
        const btn = currentPlayingCard.querySelector('.play-btn-mini');
        if (btn) btn.innerHTML = '<i class="fas fa-play"></i>';
        currentPlayingCard = null;
    }
    localStorage.removeItem('currentPlayingTrackId');
}

export function getCurrentPlayingTrack() {
    return currentTrackId;
}