// EDU MP State
const eduMpState = {
    stations: {
        'MP 1': { id: 'MP 1', status: 0 },
        'MP 2': { id: 'MP 2', status: 1 },
        'MP 3': { id: 'MP 3', status: 1 },
        'MP 4': { id: 'MP 4', status: 1 }
    },
    sequence: ['MP 2', 'MP 3', 'MP 4', 'MP 1'],
    currentHighlightIdx: 0, // Points to 'MP 2'
    refillPointerIdx: 0 // Ext 1 updating pointer
};

const eduMpContainer = document.getElementById('edu-mp-container');

function getPreviousStationId(idx) {
    if (idx === 0) return eduMpState.sequence[eduMpState.sequence.length - 1];
    return eduMpState.sequence[idx - 1];
}

function renderEduMp() {
    eduMpContainer.innerHTML = '';
    
    // We want to render them in standard grid order: 1, 3, 2, 4 (so 1 and 3 are top row according to requirements)
    // grid-2x2 will place them:
    // MP 1 | MP 3
    // MP 2 | MP 4
    const renderOrder = ['MP 1', 'MP 3', 'MP 2', 'MP 4'];
    
    renderOrder.forEach(id => {
        const station = eduMpState.stations[id];
        const isHighlighted = (eduMpState.sequence[eduMpState.currentHighlightIdx] === id);
        
        station.showRefill = true;
        station.isRefillPointer = (eduMpState.sequence[eduMpState.refillPointerIdx] === id);
        
        window.appUtils.renderStationCard(station, isHighlighted, eduMpContainer, {
            evaluateNormalPermission: (st, isHL) => {
                // Cannot interact if "No Trolley"
                if (st.status === 0) return false;
                // Interlock: Can only click if highlighted OR if normal users interlock disabled
                if (!appState.interlockEnabled) return true;
                return isHL;
            },
            onNormalToggle: (id) => {
                const s = eduMpState.stations[id];
                if (s.status === 1) s.status = 2; // Empty to Full
                else if (s.status === 2) s.status = 1; // Full to Empty
                renderEduMp();
            },
            onAdminSet: (id, status) => {
                eduMpState.stations[id].status = status;
                renderEduMp();
            },
            onAdminHighlight: (id) => {
                const seqIdx = eduMpState.sequence.indexOf(id);
                if(seqIdx !== -1) {
                    eduMpState.currentHighlightIdx = seqIdx;
                    renderEduMp();
                }
            }
        });
    });
}

function triggerEduMpMove() {
    const currentId = eduMpState.sequence[eduMpState.currentHighlightIdx];
    const currentStation = eduMpState.stations[currentId];
    
    // Condition: highlighted is FULL (2)
    if (currentStation.status !== 2) {
        alert("Cannot Move Robot: Highlighted station must be FULL TROLLEY (Green)");
        return;
    }
    
    // 1. Current Station -> No Trolley (0)
    currentStation.status = 0;
    
    // 2. Previous Station -> Empty (1)
    const prevId = getPreviousStationId(eduMpState.currentHighlightIdx);
    eduMpState.stations[prevId].status = 1;
    
    // 3. Highlight Move to next
    eduMpState.currentHighlightIdx = (eduMpState.currentHighlightIdx + 1) % eduMpState.sequence.length;
    
    renderEduMp();
}

// Global Event Handlers
document.addEventListener('viewChanged', (e) => {
    if (e.detail.viewId === 'edu-mp') renderEduMp();
});
document.addEventListener('roleChanged', () => {
    if (appState.currentView === 'edu-mp') renderEduMp();
});

// Hijack move button when active
document.getElementById('btn-move-robot').addEventListener('click', () => {
    if (appState.currentView === 'edu-mp') {
        triggerEduMpMove();
    }
});

document.getElementById('btn-sim-ext1').addEventListener('click', () => {
    if (appState.currentView === 'edu-mp') {
        const currentId = eduMpState.sequence[eduMpState.refillPointerIdx];
        const currentStation = eduMpState.stations[currentId];
        
        // update only empty (1) -> full (2)
        if (currentStation.status !== 1) {
            alert("Cannot Refill: Trolley is not empty.");
            return;
        }

        currentStation.status = 2; 
        
        // then pointer will move to next station
        eduMpState.refillPointerIdx = (eduMpState.refillPointerIdx + 1) % eduMpState.sequence.length;
        
        renderEduMp();
    }
});

// Initial Render
if (appState.currentView === 'edu-mp') renderEduMp();
