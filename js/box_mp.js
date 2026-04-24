// BOX MP State
// 0=Gray(No), 1=Yellow(Empty), 2=Green(Full)
const boxMpLogicGroups = {
    'BCR2': {
        type: 3,
        stations: [
            { id: 'BCR2-1', status: 0 },
            { id: 'BCR2-2', status: 2 },
            { id: 'BCR2-3', status: 2 }
        ],
        sequence: [1, 2, 0], // Indices: 2->3->1
        currentHighlightIdx: 0 // Points to index 1 ('BCR2-2')
    },
    'SPOT': {
        type: 3,
        stations: [
            { id: 'SPOT-1', status: 0 },
            { id: 'SPOT-2', status: 2 },
            { id: 'SPOT-3', status: 2 }
        ],
        sequence: [1, 2, 0],
        currentHighlightIdx: 0
    },
    'BCR1': {
        type: 2,
        stations: [
            { id: 'BCR1 FULL QUEUE', status: 2 },
            { id: 'BCR1 EMPTY QUEUE', status: 0 }
        ],
        sequence: [0], // Fixed highlight at index 0
        currentHighlightIdx: 0
    },
    'RS': {
        type: 2,
        stations: [
            { id: 'RS FULL QUEUE', status: 2 },
            { id: 'RS EMPTY QUEUE', status: 0 }
        ],
        sequence: [0], // Fixed highlight at index 0
        currentHighlightIdx: 0
    },
    'BOX': {
        type: 3,
        stations: [
            { id: 'BOX-1', status: 0 },
            { id: 'BOX-2', status: 2 },
            { id: 'BOX-3', status: 2 }
        ],
        sequence: [1, 2, 0],
        currentHighlightIdx: 0
    }
};

const boxMpContainer = document.getElementById('box-mp-container');

function createStationCardsForGroup(lgId, gridEl) {
    const lg = boxMpLogicGroups[lgId];
    lg.stations.forEach((station, idx) => {
        const isHighlighted = (lg.sequence[lg.currentHighlightIdx] === idx);

        window.appUtils.renderStationCard(station, isHighlighted, gridEl, {
            evaluateNormalPermission: (st, isHL) => {
                if (lg.type === 3) {
                    if (st.status === 0) return false;
                    if (!appState.interlockEnabled) return true;
                    return isHL;
                } else if (lg.type === 2) {
                    // No restriction, no interlock
                    return true;
                }
            },
            onNormalToggle: (id) => {
                const s = lg.stations.find(x => x.id === id);
                if (lg.type === 3) {
                    if (s.status === 1) s.status = 2; // Empty to Full
                    else if (s.status === 2) s.status = 1; // Full to Empty
                } else if (lg.type === 2) {
                    const stIdx = lg.stations.findIndex(x => x.id === id);
                    if (stIdx === lg.sequence[lg.currentHighlightIdx]) {
                        // Highlight station: No Troll <-> Full Troll (0 <-> 2)
                        if (s.status === 0) s.status = 2;
                        else if (s.status === 2) s.status = 0;
                        else if (s.status === 1) s.status = 2; // Extra fallback
                    } else {
                        // Other station: Empty <-> No Troll (1 <-> 0)
                        if (s.status === 1) s.status = 0;
                        else if (s.status === 0) s.status = 1;
                        else if (s.status === 2) s.status = 1; // Extra fallback
                    }
                }
                renderBoxMp();
            },
            onAdminSet: (id, status) => {
                const s = lg.stations.find(x => x.id === id);
                s.status = status;
                renderBoxMp();
            },
            onAdminHighlight: (id) => {
                const stIdx = lg.stations.findIndex(x => x.id === id);
                if (lg.type === 3) {
                    const seqI = lg.sequence.indexOf(stIdx);
                    if (seqI !== -1) lg.currentHighlightIdx = seqI;
                } else {
                    // Force fix highlight
                    lg.sequence[0] = stIdx;
                }
                renderBoxMp();
            }
        });
    });
}

function renderBoxMp() {
    boxMpContainer.innerHTML = '';
    const role = appState.userRole;
    const selected = appState.selectedGroup;

    const renderGroup = (id, title, layoutClass) => {
        // FILTERING LOGIC: If Normal user and a specific group is selected, hide the others
        if (role === 'normal' && selected !== 'all' && selected !== id) {
            return;
        }

        const block = document.createElement('div');
        block.className = 'station-group flex-column';
        block.innerHTML = `<div class="station-group-title">${title}</div><div class="${layoutClass} scale-to-fit" id="grid-${id.toLowerCase()}"></div>`;
        boxMpContainer.appendChild(block);
        createStationCardsForGroup(id, block.querySelector(`#grid-${id.toLowerCase()}`));
    };

    renderGroup('BCR2', 'BCR2 Group', 'grid-1x3');
    renderGroup('SPOT', 'SPOT Group', 'grid-1x3');
    renderGroup('BCR1', 'BCR1 Group', 'grid-1x2');
    renderGroup('RS', 'RS Group', 'grid-1x2');
    renderGroup('BOX', 'BOX Group', 'grid-1x3');
}

function triggerBoxMpMove() {
    let operated = false;

    Object.keys(boxMpLogicGroups).forEach(lgId => {
        if (appState.selectedGroup !== 'all' && lgId !== appState.selectedGroup) return;

        const lg = boxMpLogicGroups[lgId];
        const highlightStIdx = lg.sequence[lg.currentHighlightIdx];
        const currentStation = lg.stations[highlightStIdx];

        if (currentStation.status === 2) {
            if (lg.type === 3) {
                // 1. Current -> No Trolley(0)
                currentStation.status = 0;
                // 2. Previous -> Empty(1)
                const prevSeqIdx = lg.currentHighlightIdx === 0 ? lg.sequence.length - 1 : lg.currentHighlightIdx - 1;
                const prevStIdx = lg.sequence[prevSeqIdx];
                lg.stations[prevStIdx].status = 1;
                // 3. Highlight Next
                lg.currentHighlightIdx = (lg.currentHighlightIdx + 1) % lg.sequence.length;
            } else if (lg.type === 2) {
                // 1. Current -> No Trolley (0)
                currentStation.status = 0;
                // 2. Other Station -> Empty (1)
                const otherStIdx = highlightStIdx === 0 ? 1 : 0;
                lg.stations[otherStIdx].status = 1;
            }
            operated = true;
        }
    });

    if (!operated) {
        alert("Cannot Move Robot: Highlighted station(s) must be FULL TROLLEY (Green)");
    } else {
        renderBoxMp();
    }
}

// Global Event Handlers
document.addEventListener('viewChanged', (e) => {
    if (e.detail.viewId === 'box-mp') renderBoxMp();
});
document.addEventListener('roleChanged', () => {
    if (appState.currentView === 'box-mp') renderBoxMp();
});
document.addEventListener('groupChanged', () => {
    if (appState.currentView === 'box-mp') renderBoxMp();
});

// Hijack move button
document.getElementById('btn-move-robot').addEventListener('click', () => {
    if (appState.currentView === 'box-mp') triggerBoxMpMove();
});

// Initial Render
if (appState.currentView === 'box-mp') renderBoxMp();
