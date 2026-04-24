document.addEventListener('DOMContentLoaded', () => {

    const stationsData = [
        { id: 1, name: 'Station 1', state: 'no_trolley' },
        { id: 3, name: 'Station 3', state: 'empty' },
        { id: 2, name: 'Station 2', state: 'empty' },
        { id: 4, name: 'Station 4', state: 'empty' }
    ];

    const stateLabels = {
        'no_trolley': 'No Trolley',
        'empty': 'Empty Trolley',
        'full': 'Full Trolley'
    };

    let currentUserRole = 'normal'; // 'normal' | 'high'
    let activeRobotDestination = 2; // Initial sequence starting from station 2

    const roleSelect = document.getElementById('roleSelect');
    const simNextMoveBtn = document.getElementById('simNextMoveBtn');
    const masterViewToggle = document.getElementById('masterViewToggle');
    const simulationControlGroup = document.getElementById('simulationControlGroup');
    const interlockControlGroup = document.getElementById('interlockControlGroup');
    const interlockToggle = document.getElementById('interlockToggle');
    const stationGrid = document.getElementById('stationGrid');
    const template = document.getElementById('stationCardTemplate');

    let interlockEnabled = true;

    function init() {
        roleSelect.addEventListener('change', (e) => {
            currentUserRole = e.target.value;
            interlockControlGroup.style.display = currentUserRole === 'high' ? 'flex' : 'none';
            renderAllStations();
        });

        interlockToggle.addEventListener('change', (e) => {
            interlockEnabled = e.target.checked;
            renderAllStations();
        });

        const robotSequence = [2, 3, 4, 1];
        
        simNextMoveBtn.addEventListener('click', () => {
            const currentIndex = robotSequence.indexOf(activeRobotDestination);
            const currentStation = robotSequence[currentIndex];
            const prevStation = robotSequence[(currentIndex - 1 + robotSequence.length) % robotSequence.length];
            const nextStation = robotSequence[(currentIndex + 1) % robotSequence.length];

            const currentObj = stationsData.find(s => s.id === currentStation);
            if (currentObj) currentObj.state = 'no_trolley';

            const prevObj = stationsData.find(s => s.id === prevStation);
            if (prevObj) prevObj.state = 'empty';

            activeRobotDestination = nextStation;
            renderAllStations();
        });

        masterViewToggle.addEventListener('click', () => {
            if (simulationControlGroup.style.display === 'none') {
                simulationControlGroup.style.display = 'flex';
                masterViewToggle.innerHTML = '<i class="fa-solid fa-eye-slash"></i> Hide Master View';
            } else {
                simulationControlGroup.style.display = 'none';
                masterViewToggle.innerHTML = '<i class="fa-solid fa-eye"></i> Show Controls';
            }
        });

        renderAllStations();
    }

    function renderAllStations() {
        stationGrid.innerHTML = '';
        stationsData.forEach(station => {
            const node = template.content.cloneNode(true);
            const card = node.querySelector('.station-card');
            
            // Set basic info
            node.querySelector('.station-id').textContent = station.name;
            node.querySelector('.status-text').textContent = stateLabels[station.state];
            
            const statusSquare = node.querySelector('.station-status-square');
            statusSquare.classList.add(`state-${station.state.replace('_', '-')}`);

            if (station.id === activeRobotDestination) {
                card.classList.add('active-destination');
            }

            // Build Actions
            const actionsContainer = node.querySelector('.station-actions');
            actionsContainer.innerHTML = '';

            const isLocked = (currentUserRole === 'normal' && station.id !== activeRobotDestination && interlockEnabled);
            const isNoTrolleyLocked = (currentUserRole === 'normal' && station.state === 'no_trolley');

            if (currentUserRole === 'normal') {
                const toggleBtn = document.createElement('button');
                toggleBtn.className = 'action-btn btn-toggle';
                
                let nextStateText = '';
                if (station.state === 'empty') {
                    nextStateText = 'Set to Full';
                    toggleBtn.innerHTML = '<i class="fa-solid fa-box"></i> ' + nextStateText;
                } else if (station.state === 'full') {
                    nextStateText = 'Set to Empty';
                    toggleBtn.innerHTML = '<i class="fa-solid fa-box-open"></i> ' + nextStateText;
                } else {
                    nextStateText = 'No Trolley';
                    toggleBtn.innerHTML = '<i class="fa-solid fa-ban"></i> ' + nextStateText;
                }
                
                toggleBtn.disabled = isLocked || isNoTrolleyLocked;
                
                toggleBtn.addEventListener('click', () => {
                    if (station.state === 'empty') {
                        updateStationState(station.id, 'full');
                    } else {
                        updateStationState(station.id, 'empty');
                    }
                });

                actionsContainer.appendChild(toggleBtn);
            } else if (currentUserRole === 'high') {
                // High User (Admin) gets 3 specific setting buttons
                const createSetBtn = (targetState, label, icon) => {
                    const btn = document.createElement('button');
                    btn.className = `action-btn btn-set ${station.state === targetState ? 'active' : ''}`;
                    btn.innerHTML = `<i class="${icon}"></i> ${label}`;
                    
                    btn.addEventListener('click', () => {
                        updateStationState(station.id, targetState);
                    });
                    return btn;
                };

                actionsContainer.appendChild(createSetBtn('no_trolley', 'No Trolley', 'fa-solid fa-ban'));
                actionsContainer.appendChild(createSetBtn('empty', 'Empty', 'fa-solid fa-box-open'));
                actionsContainer.appendChild(createSetBtn('full', 'Full', 'fa-solid fa-box'));
            }

            stationGrid.appendChild(card);
        });

        const activeStationObj = stationsData.find(s => s.id === activeRobotDestination);
        if (activeStationObj && activeStationObj.state === 'full') {
            simNextMoveBtn.disabled = false;
        } else {
            simNextMoveBtn.disabled = true;
        }
    }

    function updateStationState(id, newState) {
        const station = stationsData.find(s => s.id === id);
        if (station) {
            station.state = newState;
            renderAllStations();
        }
    }

    init();
});
