// Global State
const appState = {
    currentView: 'home',
    userRole: 'normal', // 'normal' or 'high'
    interlockEnabled: true,
    isSimControlsVisible: true
};

// Elements
const viewSections = document.querySelectorAll('.view-section');
const navCards = document.querySelectorAll('.nav-card');
const backBtns = document.querySelectorAll('.back-btn');
const sidebarHomeBtn = document.getElementById('sidebar-home-btn');

const roleSelect = document.getElementById('roleSelect');
const interlockToggle = document.getElementById('interlockToggle');
const interlockToggleGroup = document.getElementById('interlock-toggle-group');
const btnSimHide = document.getElementById('btn-sim-hide');
const simControls = document.getElementById('sim-controls');
const btnMoveRobot = document.getElementById('btn-move-robot');
const btnEmptying = document.getElementById('btn-emptying');
const btnSimExt1 = document.getElementById('btn-sim-ext1');

// Navigation Logic
function switchView(viewId) {
    appState.currentView = viewId;
    viewSections.forEach(section => {
        if (section.id === `view-${viewId}`) {
            section.classList.remove('hidden');
            section.classList.add('active');
        } else {
            section.classList.remove('active');
            section.classList.add('hidden');
        }
    });

    // Update Bottom Footer visibility and buttons
    if (viewId === 'home' || !appState.isSimControlsVisible) {
        simControls.classList.add('hidden');
    } else {
        simControls.classList.remove('hidden');

        // Empty trolley control showing only at POF Dashboard type
        if (viewId === 'edu-pof' || viewId === 'box-pof') {
            btnEmptying.classList.remove('hidden');
        } else {
            btnEmptying.classList.add('hidden');
        }

        if (viewId === 'edu-mp') {
            if (btnSimExt1) btnSimExt1.classList.remove('hidden');
        } else {
            if (btnSimExt1) btnSimExt1.classList.add('hidden');
        }

        // Manage Group Select Dropdown
        const groupSelectGroup = document.getElementById('group-select-group');
        const groupSelect = document.getElementById('groupSelect');
        groupSelect.innerHTML = '<option value="all">All Groups</option>'; // reset

        if (viewId === 'edu-pof') {
            groupSelectGroup.classList.remove('hidden');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="ENGINE GROUP">Engine Group</option>');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="TRANSMISSION GROUP">Transmission Group</option>');
        } else if (viewId === 'box-mp') {
            groupSelectGroup.classList.remove('hidden');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="BCR2">BCR2 Group</option>');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="SPOT">SPOT Group</option>');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="BCR1">BCR1 Group</option>');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="RS">RS Group</option>');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="BOX">BOX Group</option>');
        } else if (viewId === 'box-pof') {
            groupSelectGroup.classList.remove('hidden');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="BCR2 GROUP">BCR2 Group</option>');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="SPOT GROUP">SPOT Group</option>');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="BCR1 GROUP">BCR1 Group</option>');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="RS GROUP">RS Group</option>');
            groupSelect.insertAdjacentHTML('beforeend', '<option value="BOX GROUP">BOX Group</option>');
        } else {
            // EDU MP -> Only 1 group, hide dropdown
            groupSelectGroup.classList.add('hidden');
        }
        appState.selectedGroup = 'all'; // default
    }

    // Dispatch a global event for submodules to potentially refresh
    document.dispatchEvent(new CustomEvent('viewChanged', { detail: { viewId } }));
}

// Event Listeners
document.getElementById('groupSelect').addEventListener('change', (e) => {
    appState.selectedGroup = e.target.value;
    document.dispatchEvent(new CustomEvent('groupChanged'));
});
navCards.forEach(card => {
    card.addEventListener('click', () => {
        const targetView = card.getAttribute('data-view');
        switchView(targetView);
    });
});

backBtns.forEach(btn => {
    btn.addEventListener('click', () => switchView('home'));
});

sidebarHomeBtn.addEventListener('click', () => switchView('home'));

// Role & Sim Controls Logic
roleSelect.addEventListener('change', (e) => {
    appState.userRole = e.target.value;
    if (appState.userRole === 'high') {
        interlockToggleGroup.classList.remove('hidden');
    } else {
        interlockToggleGroup.classList.add('hidden');
    }
    document.dispatchEvent(new CustomEvent('roleChanged'));
});

interlockToggle.addEventListener('change', (e) => {
    appState.interlockEnabled = e.target.checked;
    document.dispatchEvent(new CustomEvent('roleChanged')); // Re-evaluate permissions
});

btnSimHide.addEventListener('click', () => {
    appState.isSimControlsVisible = false;
    simControls.classList.add('hidden');
});

// Utility render functions
const STATUS_COLORS = ['state-no-trolley', 'state-empty', 'state-full'];
const STATUS_TEXTS = ['NO TROLLEY', 'EMPTY TROLLEY', 'FULL TROLLEY'];

function renderStationCard(stationData, isHighlighted, container, callbacks) {
    const template = document.getElementById('stationCardTemplate');
    const clone = template.content.cloneNode(true);
    const cardEl = clone.querySelector('.station-card');

    // Station Info
    clone.querySelector('.station-id').textContent = stationData.id;

    // Highlight (Robot Pointer Text)
    const robotVal = clone.querySelector('.robot-val');
    if (robotVal) {
        if (isHighlighted) {
            robotVal.textContent = 'True';
            robotVal.style.color = '#28a745';
        } else {
            robotVal.textContent = 'False';
            robotVal.style.color = '#dc3545';
        }
    }

    // Status Area
    const statusSquare = clone.querySelector('.station-status-square');
    const statusText = clone.querySelector('.status-text');
    statusSquare.classList.add(STATUS_COLORS[stationData.status]);
    statusText.textContent = STATUS_TEXTS[stationData.status];

    // Refill Pointer Area
    if (stationData.showRefill) {
        const refillEl = clone.querySelector('.station-refill-pointer');
        const refillVal = clone.querySelector('.refill-val');
        refillEl.style.display = 'block';
        if (stationData.isRefillPointer) {
            refillVal.textContent = 'True';
            refillVal.style.color = '#28a745';
        } else {
            refillVal.textContent = 'False';
            refillVal.style.color = '#dc3545';
        }
    }

    // Actions UI Mode
    const normalActions = clone.querySelector('.normal-actions');
    const adminActions = clone.querySelector('.admin-actions');
    const btnSetHighlight = clone.querySelector('.admin-set-highlight');

    if (appState.userRole === 'high') {
        normalActions.classList.add('hidden');
        adminActions.classList.remove('hidden');

        // Setup admin buttons
        const btnNo = clone.querySelector('.admin-set-no');
        const btnEmpty = clone.querySelector('.admin-set-empty');
        const btnFull = clone.querySelector('.admin-set-full');

        btnNo.addEventListener('click', () => callbacks.onAdminSet(stationData.id, 0));
        btnEmpty.addEventListener('click', () => callbacks.onAdminSet(stationData.id, 1));
        btnFull.addEventListener('click', () => callbacks.onAdminSet(stationData.id, 2));

        if (callbacks.onAdminHighlight) {
            btnSetHighlight.classList.remove('hidden');
            btnSetHighlight.addEventListener('click', () => callbacks.onAdminHighlight(stationData.id));
        }
    } else {
        adminActions.classList.add('hidden');
        normalActions.classList.remove('hidden');

        const toggleBtn = clone.querySelector('.toggle-btn-normal');

        // Evaluate Normal User Permissions
        const canInteract = callbacks.evaluateNormalPermission(stationData, isHighlighted);
        if (!canInteract) {
            toggleBtn.disabled = true;
        }

        toggleBtn.addEventListener('click', () => {
            if (!toggleBtn.disabled) {
                callbacks.onNormalToggle(stationData.id);
            }
        });
    }

    container.appendChild(clone);
}

// Expose Utils
window.appUtils = {
    renderStationCard
};
