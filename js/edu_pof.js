// EDU POF State
const eduPofState = {
    groups: [
        {
            groupId: 'ENGINE GROUP',
            stations: {
                'ENG A': { id: 'ENG A', status: 2 },
                'ENG B': { id: 'ENG B', status: 2 }
            },
            sequence: ['ENG A', 'ENG B'],
            currentHighlightIdx: 0 // Points to 'ENG A'
        },
        {
            groupId: 'TRANSMISSION GROUP',
            stations: {
                'TRN A': { id: 'TRN A', status: 2 },
                'TRN B': { id: 'TRN B', status: 2 }
            },
            sequence: ['TRN A', 'TRN B'],
            currentHighlightIdx: 0 // Points to 'TRN A'
        }
    ]
};

const eduPofContainer = document.getElementById('edu-pof-container');

function renderEduPof() {
    eduPofContainer.innerHTML = '';
    const role = appState.userRole;
    const selected = appState.selectedGroup;

    eduPofState.groups.forEach(group => {
        // FILTERING LOGIC: If Normal user and a specific group is selected, hide the others
        if (role === 'normal' && selected !== 'all' && selected !== group.groupId) {
            return;
        }

        // Create Group Container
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
                    // Normal users are view only for POF
                    return false;
                },
                onNormalToggle: () => {
                    // Do nothing
                },
                onAdminSet: (id, status) => {
                    group.stations[id].status = status;
                    renderEduPof();
                },
                onAdminHighlight: (id) => {
                    const seqIdx = group.sequence.indexOf(id);
                    if (seqIdx !== -1) {
                        group.currentHighlightIdx = seqIdx;
                        renderEduPof();
                    }
                }
            });
        });

        groupEl.appendChild(gridEl);
        eduPofContainer.appendChild(groupEl);
    });
}

function triggerEduPofEmptying() {
    // Emptying trigger applies to all highlighted stations that are FULL
    let operated = false;
    eduPofState.groups.forEach(group => {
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
        renderEduPof();
    }
}

function triggerEduPofMove() {
    let operated = false;
    eduPofState.groups.forEach(group => {
        if (appState.selectedGroup !== 'all' && group.groupId !== appState.selectedGroup) return;

        const currentId = group.sequence[group.currentHighlightIdx];
        const currentStation = group.stations[currentId];

        // Condition: current is EMPTY (1)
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
        renderEduPof();
    }
}

// Global Event Handlers
document.addEventListener('viewChanged', (e) => {
    if (e.detail.viewId === 'edu-pof') renderEduPof();
});
document.addEventListener('roleChanged', () => {
    if (appState.currentView === 'edu-pof') renderEduPof();
});
document.addEventListener('groupChanged', () => {
    if (appState.currentView === 'edu-pof') renderEduPof();
});

// Hijack move and emptying buttons when active
document.getElementById('btn-move-robot').addEventListener('click', () => {
    if (appState.currentView === 'edu-pof') triggerEduPofMove();
});
document.getElementById('btn-emptying').addEventListener('click', () => {
    if (appState.currentView === 'edu-pof') triggerEduPofEmptying();
});

// Initial Render
if (appState.currentView === 'edu-pof') renderEduPof();
