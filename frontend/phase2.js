// MATRIX BACKGROUND (Reused from Phase 1 roughly)
const canvas = document.getElementById('matrix-bg');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
const chars = '01XY';
const fontSize = 14;
const columns = canvas.width / fontSize;
const drops = Array(Math.floor(columns)).fill(1);
function drawMatrix() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#0f0'; // Green for Phase 2 shift? Or stick to red? Let's go Cyan/Red mix
    ctx.font = `${fontSize}px monospace`;
    for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillStyle = Math.random() > 0.5 ? '#00f3ff' : '#ff0055';
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
        drops[i]++;
    }
}
setInterval(drawMatrix, 50);

// --- GAME LOGIC ---

const problems = [
    { id: 'p1', name: 'FIREWALL_ALPHA', type: 'String Manipulation', diff: 'EASY', pts: 100 },
    { id: 'p2', name: 'GATEKEEPER_V2', type: 'Sorting & Arrays', diff: 'EASY', pts: 150 },
    { id: 'p3', name: 'LEDGER_SYNC', type: 'Hash Maps', diff: 'MEDIUM', pts: 300 },
    { id: 'p4', name: 'VAULT_ROUTING', type: 'Graph Theory (BFS)', diff: 'HARD', pts: 500 },
    { id: 'p5', name: 'ENCRYPTION_X', type: 'Bit Manipulation', diff: 'MEDIUM', pts: 250 },
    { id: 'p6', name: 'LOAD_BALANCER', type: 'Greedy Algo', diff: 'MEDIUM', pts: 350 },
    { id: 'p7', name: 'KERNEL_BREACH', type: 'Dynamic Programming', diff: 'HARD', pts: 600 },
    { id: 'p8', name: 'TRACE_AVOID', type: 'Math / geometry', diff: 'HARD', pts: 550 }
];

let payload = [];
const MAX_SLOTS = 4;

const daemonGrid = document.getElementById('daemon-grid');
const payloadList = document.getElementById('payload-slots');
const slotCount = document.getElementById('slot-count');
const totalReward = document.getElementById('total-reward');
const riskLevel = document.getElementById('risk-level');
const lockBtn = document.getElementById('lock-btn');

function render() {
    // 1. Render Left Grid
    daemonGrid.innerHTML = '';
    problems.forEach(p => {
        const isSelected = payload.find(x => x.id === p.id);
        const card = document.createElement('div');
        card.className = `daemon-card ${isSelected ? 'selected' : ''}`;
        card.innerHTML = `
            <h4>${p.name}</h4>
            <span class="type">${p.type}</span>
            <div class="daemon-stats">
                <span class="stat-pts">${p.pts} CREDITS</span>
                <span class="stat-diff diff-${p.diff}">${p.diff}</span>
            </div>
        `;
        card.onclick = () => { if (!isSelected) selectProblem(p); };
        daemonGrid.appendChild(card);
    });

    // 2. Render Right Payload
    payloadList.innerHTML = '';
    let totalPts = 0;
    let riskParams = 0;

    // Fill slots (including empty)
    for (let i = 0; i < MAX_SLOTS; i++) {
        const item = payload[i];
        const slot = document.createElement('div');

        if (item) {
            let pts = item.pts;
            if (item.mod === 'overclock') { pts *= 2; riskParams += 25; }
            else if (item.mod === 'sandbox') { pts = Math.floor(pts / 2); riskParams -= 10; }
            else { riskParams += 10; }

            totalPts += pts;

            slot.className = 'slot-item';
            slot.innerHTML = `
                <div class="slot-header">
                    <span class="slot-name">${item.name}</span>
                    <span class="slot-remove" onclick="removeProblem('${item.id}')">[X]</span>
                </div>
                <div class="slot-mods">
                    <div class="mod-chip ${item.mod === 'overclock' ? 'active-overclock' : ''}" onclick="setMod('${item.id}', 'overclock')">OVERCLOCK (x2)</div>
                    <div class="mod-chip ${item.mod === 'sandbox' ? 'active-sandbox' : ''}" onclick="setMod('${item.id}', 'sandbox')">SANDBOX (Safe)</div>
                </div>
            `;
        } else {
            slot.className = 'slot-item empty';
            slot.style.borderStyle = 'dashed';
            slot.style.opacity = '0.3';
            slot.innerHTML = `<div style="text-align:center; padding:10px;">-- OPEN SOCKET --</div>`;
        }
        payloadList.appendChild(slot);
    }

    // 3. Updates Stats
    slotCount.innerText = payload.length;
    totalReward.innerText = totalPts + " CREDITS";

    // Risk Calculation
    let riskStr = "LOW";
    let riskColor = "#00ff9d";
    if (riskParams > 60) { riskStr = "CRITICAL"; riskColor = "#ff0055"; }
    else if (riskParams > 40) { riskStr = "HIGH"; riskColor = "orange"; }
    else if (riskParams > 20) { riskStr = "MODERATE"; riskColor = "yellow"; }

    riskLevel.innerText = riskStr;
    riskLevel.style.color = riskColor;

    // 4. Update Button
    if (payload.length === MAX_SLOTS) {
        lockBtn.classList.remove('disabled');
        lockBtn.disabled = false;
    } else {
        lockBtn.classList.add('disabled');
        lockBtn.disabled = true;
    }
}

function selectProblem(p) {
    if (payload.length >= MAX_SLOTS) return;
    payload.push({ ...p, mod: null });
    render();
}

// Global scope for onclicks
window.removeProblem = (id) => {
    payload = payload.filter(p => p.id !== id);
    render();
};

window.setMod = (id, type) => {
    const item = payload.find(p => p.id === id);
    if (!item) return;
    if (item.mod === type) item.mod = null; // toggle off
    else item.mod = type;
    render();
};

document.getElementById('clear-btn').onclick = () => {
    payload = [];
    render();
};

lockBtn.onclick = () => {
    if (confirm(">> WARNING: CONFIRM ATTACK PAYLOAD?\n\nThis cannot be undone.")) {
        // Save payload logic would go here if we were using a real backend
        // For now, Phase 3 uses a mock backup.

        document.getElementById('transition-overlay').classList.remove('hidden');
        setTimeout(() => {
            window.location.href = 'phase3.html';
        }, 2200);
    }
};

render();
