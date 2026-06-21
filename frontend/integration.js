document.addEventListener("DOMContentLoaded", () => {
    // 1. Context Detection based on Document Title
    const title = document.title || "";
    const isTerminal = title.includes("Terminal");
    const isMemo = title.includes("Memo");
    const isRisk = title.includes("Risk");
    const isDebate = title.includes("Debate") || title.includes("Committee");
    const isAgents = title.includes("Fleet") || title.includes("Command");

    // 2. Locate Shared UI Elements
    // Matches the absolute container used for terminal logs in the UI designs
    const terminalLogs = document.querySelector('.bg-\\[\\#050816\\] .flex-col');
    if (terminalLogs) {
        terminalLogs.innerHTML = ''; // Clear mock logs
    }

    // 3. Initialize Server-Sent Events Connection to local backend
    // In production, ticker would be dynamic based on user input
    const es = new EventSource('http://localhost:8080/api/stream/research?ticker=NVDA');
    
    // Generic message handler
    es.onmessage = (e) => {
        console.log("Unhandled SSE Event:", e.type, e.data);
    };

    // --- EVENT HANDLERS ---

    es.addEventListener('START', (e) => {
        const data = JSON.parse(e.data);
        logToTerminal(`[${new Date().toLocaleTimeString()}] SYSTEM: ${data.message}`, 'text-primary font-bold');
    });

    es.addEventListener('AGENT_STATUS', (e) => {
        const data = JSON.parse(e.data);
        logToTerminal(`[${new Date().toLocaleTimeString()}] AGENT_${data.agent.toUpperCase()}: completed task.`);
        
        // Update Agent Fleet UI cards if we are on the Fleet screen
        if (isAgents) {
            const cards = document.querySelectorAll('.bg-surface-container');
            cards.forEach(c => {
                if(c.textContent.toLowerCase().includes(data.agent)) {
                    // Flash primary border to indicate activity
                    c.classList.add('border-primary');
                    c.classList.add('shadow-[inset_0_0_10px_rgba(173,198,255,0.1)]');
                    setTimeout(() => {
                        c.classList.remove('border-primary');
                        c.classList.remove('shadow-[inset_0_0_10px_rgba(173,198,255,0.1)]');
                    }, 2000);
                }
            });
        }
    });

    es.addEventListener('PROGRESS', (e) => {
        const data = JSON.parse(e.data);
        logToTerminal(`[${new Date().toLocaleTimeString()}] PROGRESS: ${data.node} node synthesized new state.`);
        
        // Update Risk UI dynamically
        if (isRisk && data.node === 'risk' && data.data.risk_matrix) {
            // Find numeric display elements and update them
            const riskDisplays = document.querySelectorAll('.font-display-lg');
            if(riskDisplays.length > 0) {
                // Heuristic update based on UI mock
                riskDisplays[0].textContent = Math.floor(data.data.risk_matrix.valueAtRisk || 0).toString();
            }
        }
    });

    es.addEventListener('VERDICT', (e) => {
        const data = JSON.parse(e.data);
        logToTerminal(`[${new Date().toLocaleTimeString()}] SYSTEM: Final Recommendation -> ${data.recommendation}`, 'text-[#4ade80] font-bold');
        
        // Update the massive INVEST/HOLD/PASS text in the UI
        const elements = document.querySelectorAll('*');
        elements.forEach(el => {
            if (el.textContent === 'INVEST' || el.textContent === 'HOLD' || el.textContent === 'PASS') {
                if(el.tagName === 'DIV' && el.classList.contains('font-display-lg')) {
                     el.textContent = data.recommendation;
                     // Change color based on verdict
                     if(data.recommendation === 'INVEST') el.className = el.className.replace(/text-\[[^\]]+\]/, 'text-[#4ade80]');
                     if(data.recommendation === 'PASS') el.className = el.className.replace(/text-\[[^\]]+\]/, 'text-[#ffb4ab]'); // Error red
                     if(data.recommendation === 'HOLD') el.className = el.className.replace(/text-\[[^\]]+\]/, 'text-[#adc6ff]'); // Primary blue
                }
            }
        });
    });

    es.addEventListener('MEMO', (e) => {
        const data = JSON.parse(e.data);
        logToTerminal(`[${new Date().toLocaleTimeString()}] SYSTEM: Institutional Memo successfully generated.`);
        
        if (isMemo) {
            // Find the prose container to inject the markdown
            const memoContainers = document.querySelectorAll('.flex-col.gap-stack-gap-md');
            if (memoContainers.length > 1) {
                // Very basic markdown to text rendering to preserve existing CSS scaffolding
                const formatted = data.content.replace(/#/g, '').replace(/\*\*/g, '');
                memoContainers[1].innerHTML = `<div class="p-4 text-on-surface whitespace-pre-wrap">${formatted}</div>`;
            }
        }
    });

    es.addEventListener('END', (e) => {
        const data = JSON.parse(e.data);
        logToTerminal(`[${new Date().toLocaleTimeString()}] SYSTEM: ${data.message}`, 'text-[#4ade80]');
        es.close(); // Terminate SSE connection
    });

    es.addEventListener('ERROR', (e) => {
        const data = JSON.parse(e.data);
        logToTerminal(`[${new Date().toLocaleTimeString()}] ERROR: ${data.message || 'Node failed'}`, 'text-[#ffb4ab] font-bold');
    });

    // Utility: Terminal Logger
    function logToTerminal(msg, colorClass = 'text-outline-variant') {
        if (!terminalLogs) return;
        const div = document.createElement('div');
        div.className = `opacity-90 transition-opacity ${colorClass}`;
        div.textContent = msg;
        terminalLogs.appendChild(div);
        
        // Auto-scroll logic
        const parent = terminalLogs.parentElement;
        if (parent) {
            parent.scrollTop = parent.scrollHeight;
        }
    }
});
