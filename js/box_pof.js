// BOX POF State
const boxPofState = {
    groups: [
        {
            groupId: 'BCR2 GROUP',
            stations: {
                'BCR2 A': { id: 'BCR2 A', status: 2 },
                'BCR2 B': { id: 'BCR2 B', status: 2 }
            },
            sequence: ['BCR2 A', 'BCR2 B'],
            currentHighlightIdx: 0
        },
        {
            groupId: 'SPOT GROUP',
            stations: {
                'SPOT A': { id: 'SPOT A', status: 2 },
                'SPOT B': { id: 'SPOT B', status: 2 }
            },
            sequence: ['SPOT A', 'SPOT B'],
            currentHighlightIdx: 0
        },
        {
            groupId: 'BCR1 GROUP',
            stations: {
                'BCR1 A': { id: 'BCR1 A', status: 2 },
                'BCR1 B': { id: 'BCR1 B', status: 2 }
            },
            sequence: ['BCR1 A', 'BCR1 B'],
            currentHighlightIdx: 0
        },
        {
            groupId: 'RS GROUP',
            stations: {
                'RS A': { id: 'RS A', status: 2 },
                'RS B': { id: 'RS B', status: 2 }
            },
            sequence: ['RS A', 'RS B'],
            currentHighlightIdx: 0
        },
        {
            groupId: 'BOX GROUP',
            stations: {
                'BOX A': { id: 'BOX A', status: 2 },
                'BOX B': { id: 'BOX B', status: 2 }
            },
            sequence: ['BOX A', 'BOX B'],
            currentHighlightIdx: 0
        }
    ]
};

const boxPofContainer = document.getElementById('box-pof-container');

function renderBoxPof() {
    boxPofContainer.innerHTML = '';
    const role = appState.userRole;
    const selected = appState.selectedGroup;

    // We render them using a grid-groups wrapper
    // Since we have 5 groups, they will wrap in 2 columns automatically
    const wrapper = document.createElement('div');
    wrapper.className = 'grid-groups scale-to-fit';

    boxPofState.groups.forEach(group => {
        // FILTERING LOGIC: If Normal user and a specific group is selected, hide the others
        if (role === 'normal' && selected !== 'all' && selected !== group.groupId) {
            return;
        }

        const groupEl = document.createElement('div');
        groupEl.className = 'station-group flex-column';

        const titleEl = document.createElement('div');
        titleEl.className = 'station-group-title';
        titleEl.textContent = group.groupId;
        groupEl.appendChild(titleEl);

        const gridEl = document.createElement('div');
        gridEl.className = 'grid-1x2 scale-to-fit';

        group.sequence.forEach(id => {
            const station = group.stations[id];
            const isHighlighted = (group.sequence[group.currentHighlightIdx] === id);

            window.appUtils.renderStationCard(station, isHighlighted, gridEl, {
                evaluateNormalPermission: () => {
                    return false; // POF is view only
                },
                onNormalToggle: () => { },
                onAdminSet: (id, status) => {
                    group.stations[id].status = status;
                    renderBoxPof();
                },
                onAdminHighlight: (id) => {
                    const seqIdx = group.sequence.indexOf(id);
                    if (seqIdx !== -1) {
                        group.currentHighlightIdx = seqIdx;
                        renderBoxPof();
                    }
                }
            });
        });

        groupEl.appendChild(gridEl);
        wrapper.appendChild(groupEl);
    });

    boxPofContainer.appendChild(wrapper);
}

function triggerBoxPofEmptying() {
    let operated = false;
    boxPofState.groups.forEach(group => {
        if (appState.selectedGroup !== 'all' && group.groupId !== appState.selectedGroup) return;

        const currentId = group.sequence[group.currentHighlightIdx];
        const currentStation = group.stations[currentId];

        if (currentStation.status === 2) {
            currentStation.status = 1; // Full -> Empty
            operated = true;
        }
    });

    if (!operated) {
        alert("Cannot Empty Trolley: Highlighted station(s) must be FULL TROLLEY (Green)");
    } else {
        renderBoxPof();
    }
}

function triggerBoxPofMove() {
    let operated = false;
    boxPofState.groups.forEach(group => {
        if (appState.selectedGroup !== 'all' && group.groupId !== appState.selectedGroup) return;

        const currentId = group.sequence[group.currentHighlightIdx];
        const currentStation = group.stations[currentId];

        if (currentStation.status === 1) {
            // 1. Current Station -> No Trolley (0)
            currentStation.status = 0;
            // 2. Highlight Move to next
            group.currentHighlightIdx = (group.currentHighlightIdx + 1) % group.sequence.length;
            operated = true;
        }
    });

    if (!operated) {
        alert("Cannot Move Robot: Highlighted station(s) must be EMPTY TROLLEY (Yellow)");
    } else {
        renderBoxPof();
    }
}

// Global Event Handlers
document.addEventListener('viewChanged', (e) => {
    if (e.detail.viewId === 'box-pof') renderBoxPof();
});
document.addEventListener('roleChanged', () => {
    if (appState.currentView === 'box-pof') renderBoxPof();
});
document.addEventListener('groupChanged', () => {
    if (appState.currentView === 'box-pof') renderBoxPof();
});

// Hijack move and emptying buttons when active
document.getElementById('btn-move-robot').addEventListener('click', () => {
    if (appState.currentView === 'box-pof') triggerBoxPofMove();
});
document.getElementById('btn-emptying').addEventListener('click', () => {
    if (appState.currentView === 'box-pof') triggerBoxPofEmptying();
});

// Initial Render
if (appState.currentView === 'box-pof') renderBoxPof();
