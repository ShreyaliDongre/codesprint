// --- MOCK PROBLEMS LINKED TO PHASE 2 ---
// In a real app, this would come from a backend or localStorage passed from Phase 2.
// We will generate a mock payload if none exists.

let activeProblemId = null;
let activePayload = [];
const savedPayload = localStorage.getItem('heist_payload');

// Default backup problems if localStorage is empty (for direct testing)
const MOCK_PAYLOAD = [
    {
        id: 'p1', name: 'FIREWALL_ALPHA', diff: 'EASY', pts: 100, mod: null,
        desc: 'Analyze the incoming traffic string. Return TRUE if it contains the sequence "x7-b9", otherwise FALSE.',
        sampleIn: '"user:admin|auth:x7-b9|token:123"', sampleOut: 'TRUE'
    },

    {
        id: 'p3', name: 'LEDGER_SYNC', diff: 'MEDIUM', pts: 300, mod: 'overclock',
        desc: 'Given two arrays of transacations, find the symmetric difference. OPTIMIZE for O(n).',
        sampleIn: '[1, 5, 9]\n[5, 2, 1]', sampleOut: '[9, 2]'
    },

    {
        id: 'p7', name: 'KERNEL_BREACH', diff: 'HARD', pts: 600, mod: null,
        desc: 'Calculate the maximum path sum in the process tree. Avoid deadlocks (negative nodes).',
        sampleIn: 'TREE_ROOT: { val: 10, left: {val: 5}, right: {val: -2} }', sampleOut: '15'
    },

    {
        id: 'p4', name: 'VAULT_ROUTING', diff: 'HARD', pts: 500, mod: 'sandbox',
        desc: 'Find shortest path in weighted graph. Mod: Sandbox active (Safe Mode).',
        sampleIn: 'NODES: 5, EDGES: [[0,1,10], [1,2,5]]', sampleOut: '15'
    }
];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    // Load payload
    /* // REAL LOGIC:
    if (savedPayload) {
        activePayload = JSON.parse(savedPayload);
    } else {
        activePayload = MOCK_PAYLOAD;
    } 
    */
    // For visual demo, mixing definitions is tricky without a DB, 
    // so let's stick to the MOCK_PAYLOAD structure but pretend it came from Phase 2.
    activePayload = MOCK_PAYLOAD;

    renderTabs();
    selectProblem(activePayload[0].id);
    startTimer();

    // Line Numbers Update
    document.getElementById('code-editor').addEventListener('input', updateLineNumbers);
    document.getElementById('code-editor').addEventListener('scroll', syncScroll);
});

// --- RENDER LOGIC ---

function renderTabs() {
    const container = document.getElementById('problem-tabs');
    container.innerHTML = '';

    activePayload.forEach(p => {
        const tab = document.createElement('div');
        tab.className = `tab ${p.solved ? 'solved' : ''}`;
        tab.id = `tab-${p.id}`;
        tab.innerText = p.name;
        tab.onclick = () => selectProblem(p.id);

        // Add Overclock/Sandbox indicator dot
        if (p.mod === 'overclock') tab.innerHTML += ' <span style="color:red">●</span>';
        if (p.mod === 'sandbox') tab.innerHTML += ' <span style="color:#00ff9d">●</span>';

        container.appendChild(tab);
    });
}

function selectProblem(id) {
    activeProblemId = id;
    const p = activePayload.find(x => x.id === id);

    // Update UI
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById(`tab-${id}`).classList.add('active');

    document.getElementById('prob-title').innerText = `// ${p.name}`;
    document.getElementById('prob-diff').innerText = `DIFF: ${p.diff}`;
    document.getElementById('prob-diff').className = `badge diff-${p.diff}`; // reused css from phase 2 if avail

    const ptsBadge = document.getElementById('prob-pts');
    let ptsDisplay = p.pts;
    if (p.mod === 'overclock') ptsDisplay *= 2;
    if (p.mod === 'sandbox') ptsDisplay = Math.floor(ptsDisplay / 2);
    ptsBadge.innerText = `PTS: ${ptsDisplay}`;

    const modBadge = document.getElementById('prob-mod');
    if (p.mod) {
        modBadge.classList.remove('hidden');
        modBadge.innerText = `MOD: ${p.mod.toUpperCase()}`;
        modBadge.style.color = p.mod === 'overclock' ? '#ff0055' : '#00ff9d';
        modBadge.style.borderColor = p.mod === 'overclock' ? '#ff0055' : '#00ff9d';
    } else {
        modBadge.classList.add('hidden');
    }

    document.getElementById('prob-desc').innerHTML = `<p>${p.desc}</p>`;
    document.getElementById('sample-in').innerText = p.sampleIn;
    document.getElementById('sample-out').innerText = p.sampleOut;

    // Clear terminal (optional preference)
    logToTerminal(`> LOADED DAEMON: ${p.name}`);
}

// --- TERMINAL & EDITOR ---

function logToTerminal(msg, type = 'info') {
    const term = document.getElementById('term-log');
    const line = document.createElement('div');
    line.className = `log-line log-${type}`;
    // Timestamp
    const now = new Date();
    const time = now.toTimeString().split(' ')[0];
    line.innerText = `[${time}] ${msg}`;
    term.appendChild(line);
    term.scrollTop = term.scrollHeight;
}

document.getElementById('clear-term').onclick = () => {
    document.getElementById('term-log').innerHTML = '';
};

function updateLineNumbers() {
    const code = document.getElementById('code-editor').value;
    const lines = code.split('\n').length;
    document.getElementById('line-numbers').innerHTML = Array(lines).fill(0).map((_, i) => i + 1).join('<br>');
}

function syncScroll() {
    const editor = document.getElementById('code-editor');
    document.getElementById('line-numbers').scrollTop = editor.scrollTop;
}

// --- ACTIONS ---

document.getElementById('run-btn').onclick = () => {
    logToTerminal("Running sample tests...", "info");
    setTimeout(() => {
        logToTerminal("Sample 1: PASSED [12ms]", "success");
        logToTerminal("Sample 2: PASSED [08ms]", "success");
    }, 800);
};

document.getElementById('submit-btn').onclick = () => {
    if (!activeProblemId) return;
    const p = activePayload.find(x => x.id === activeProblemId);

    logToTerminal(`Submitting payload to ${p.name}...`, "warn");

    // SIMULATE JUDGE
    setTimeout(() => {
        // Random outcome for demo
        const outcome = Math.random();

        if (outcome > 0.6) {
            logToTerminal("VERDICT: ACCESS GRANTED (AC)", "success");
            logToTerminal(`+${p.pts} CREDITS UPLOADED.`, "success");
            p.solved = true;
            renderTabs();
            selectProblem(p.id); // RefreshUI
            checkWinCondition();
        } else if (outcome > 0.3) {
            logToTerminal("VERDICT: WRONG ACCESS CODE (WA)", "error");
            logToTerminal("HEAT INCREASED. PENALTY INCURRED.", "error");
            updateHeat(10);
        } else {
            logToTerminal("VERDICT: TRACE LIMIT EXCEEDED (TLE)", "error");
            logToTerminal("OPTIMIZATION REQUIRED.", "warn");
            updateHeat(5);
        }
    }, 1500);
};

let heat = 0;
function updateHeat(amount) {
    heat = Math.min(100, heat + amount);
    document.getElementById('heat-level').innerText = heat + '%';
}

function checkWinCondition() {
    const solvedCount = activePayload.filter(p => p.solved).length;
    document.getElementById('progress-text').innerText = `${solvedCount}/4`;

    if (solvedCount === 4) {
        setTimeout(() => {
            document.getElementById('transition-overlay').classList.remove('hidden');
        }, 1000);
    }
}

function startTimer() {
    // Mock timer
    // In real app, sync with server end time
}
