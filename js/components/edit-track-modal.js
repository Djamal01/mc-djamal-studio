import { updateTrack } from '../models/track.js';
import { getAllTracks } from '../models/track.js';
import { showToast } from '../core/utils.js';
import { validateTrackTitle, validateTags, validateBpm, validateDescription } from '../core/validation.js';

export async function openEditModal(trackId, title, description, tags, bpm, key, allowDownload) {
    console.log('🔧 openEditModal pour:', trackId);
    try {
        let modal = document.getElementById('editSimpleModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'editSimpleModal';
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-content" style="max-width:500px;">
                    <span class="close-modal">&times;</span>
                    <h3><i class="fas fa-edit"></i> Modifier la production</h3>
                    <input type="text" id="editTitle" maxlength="100" placeholder="Titre">
                    <textarea id="editDescription" rows="3" maxlength="1000" placeholder="Description"></textarea>
                    <div style="display:flex; gap:0.5rem;">
                        <input type="number" id="editBpm" placeholder="BPM" style="flex:1;" min="0" max="250">
                        <select id="editKey" style="flex:1;">
                            <option value="">Tonalité</option>
                            <optgroup label="Majeur"><option value="Do majeur">Do majeur</option><option value="Re majeur">Re majeur</option><option value="Mi majeur">Mi majeur</option><option value="Fa majeur">Fa majeur</option><option value="Sol majeur">Sol majeur</option><option value="La majeur">La majeur</option><option value="Si majeur">Si majeur</option></optgroup>
                            <optgroup label="Mineur"><option value="Do mineur">Do mineur</option><option value="Re mineur">Re mineur</option><option value="Mi mineur">Mi mineur</option><option value="Fa mineur">Fa mineur</option><option value="Sol mineur">Sol mineur</option><option value="La mineur">La mineur</option><option value="Si mineur">Si mineur</option></optgroup>
                        </select>
                    </div>
                    <input type="text" id="editTags" placeholder="Tags (séparés par des virgules)">
                    <label><input type="checkbox" id="editAllowDownload"> Autoriser le téléchargement</label>
                    <button id="saveEditBtn" class="modal-btn">Enregistrer</button>
                </div>
            `;
            document.body.appendChild(modal);
            const closeBtn = modal.querySelector('.close-modal');
            if (closeBtn) closeBtn.onclick = () => modal.style.display = 'none';
        }
        document.getElementById('editTitle').value = title || '';
        document.getElementById('editDescription').value = description || '';
        document.getElementById('editBpm').value = (bpm === '---' || bpm === '--') ? '' : bpm;
        document.getElementById('editKey').value = (key === '---' || key === '--') ? '' : key;
        let tagsString = Array.isArray(tags) ? tags.join(', ') : (typeof tags === 'string' ? tags : '');
        document.getElementById('editTags').value = tagsString;
        document.getElementById('editAllowDownload').checked = allowDownload === true;
        modal.style.display = 'block';
        const saveBtn = document.getElementById('saveEditBtn');
        if (saveBtn) {
            const newSaveBtn = saveBtn.cloneNode(true);
            saveBtn.parentNode.replaceChild(newSaveBtn, saveBtn);
            newSaveBtn.onclick = async () => {
                const newTitle = document.getElementById('editTitle').value.trim();
                const titleCheck = validateTrackTitle(newTitle);
                if (!titleCheck.valid) { showToast(titleCheck.error, 'error'); return; }
                const newDescription = document.getElementById('editDescription').value.trim();
                const descCheck = validateDescription(newDescription);
                if (!descCheck.valid) { showToast(descCheck.error, 'error'); return; }
                const newBpm = document.getElementById('editBpm').value;
                const bpmCheck = validateBpm(newBpm);
                if (!bpmCheck.valid) { showToast(bpmCheck.error, 'error'); return; }
                const tagsInput = document.getElementById('editTags').value;
                const newTags = tagsInput.split(',').map(t => t.trim().toLowerCase()).filter(t => t);
                const tagsCheck = validateTags(newTags);
                if (!tagsCheck.valid) { showToast(tagsCheck.error, 'error'); return; }
                const newAllowDownload = document.getElementById('editAllowDownload').checked;
                await updateTrack(trackId, {
                    title: newTitle,
                    description: newDescription,
                    bpm: newBpm || '---',
                    key: document.getElementById('editKey').value || '---',
                    tags: newTags.length ? newTags : ['Experimental'],
                    allow_download: newAllowDownload ? 1 : 0
                });
                modal.style.display = 'none';
                showToast('✅ Production mise à jour !', 'success');
                await getAllTracks(true);
                location.reload();
            };
        }
    } catch (error) { console.error(error); alert('Erreur: ' + error.message); }
}