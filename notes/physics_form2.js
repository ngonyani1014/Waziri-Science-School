// physics_form2.js - MathJax v3 (SVG), Solution Toggles, Fast Print & Optional PDF Export

(function setupMathJax() {
    if (!window.MathJax) {
        window.MathJax = {
            tex: {
                inlineMath: [['$', '$'], ['\\(', '\\)']],
                displayMath: [['$$', '$$'], ['\\[', '\\]']],
                packages: { '[+]': ['ams', 'newcommand', 'configmacros', 'action'] }
            },
            options: {
                skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
            },
            svg: {
                fontCache: 'global',
                scale: 1,
                minScale: 0.85
            }
        };
    }

    if (!document.getElementById('MathJax-script')) {
        const script = document.createElement('script');
        script.id = 'MathJax-script';
        script.async = true;
        script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-svg.js';
        document.head.appendChild(script);
    }
})();

async function waitForMathJax(timeoutMs = 5000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
        if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
            if (window.MathJax.startup && window.MathJax.startup.promise) {
                try {
                    await Promise.race([
                        window.MathJax.startup.promise,
                        new Promise((resolve) => setTimeout(resolve, 1500))
                    ]);
                } catch (_) {}
            }
            return true;
        }
        await new Promise((resolve) => setTimeout(resolve, 50));
    }
    return Boolean(window.MathJax && typeof window.MathJax.typesetPromise === 'function');
}

window.reRenderMath = async function reRenderMath(targetEl) {
    const ready = await waitForMathJax();
    if (!ready) return;

    try {
        await window.MathJax.typesetPromise(targetEl ? [targetEl] : undefined);
    } catch (err) {
        console.error('MathJax typeset error:', err);
    }
};

function findSolutionPanel(targetOrBtn) {
    if (typeof targetOrBtn === 'string') {
        return document.getElementById(targetOrBtn);
    }

    const btn = targetOrBtn && targetOrBtn.nodeType === 1 ? targetOrBtn : null;
    if (!btn) return null;

    if (btn.nextElementSibling && btn.nextElementSibling.matches('.solution-content, .solution-box')) {
        return btn.nextElementSibling;
    }

    const box = btn.closest('.example-box, .question-box, .card, article, section, div') || document;
    return box.querySelector('.solution-content, .solution-box');
}

function setSolutionsOpen(container, open) {
    const panels = Array.from(container.querySelectorAll('.solution-content, .solution-box'));
    const saved = panels.map((panel) => ({
        panel,
        hadShow: panel.classList.contains('show'),
        hadOpen: panel.classList.contains('is-open'),
        prevDisplay: panel.style.display
    }));

    panels.forEach((panel) => {
        panel.classList.toggle('show', open);
        panel.classList.toggle('is-open', open);
        panel.style.display = open ? 'block' : 'none';
    });

    return () => {
        saved.forEach(({ panel, hadShow, hadOpen, prevDisplay }) => {
            panel.classList.toggle('show', hadShow);
            panel.classList.toggle('is-open', hadOpen);
            panel.style.display = prevDisplay;
        });
    };
}

window.toggleSolution = function toggleSolution(targetOrBtn, explicitBtn) {
    const btn =
        explicitBtn && explicitBtn.nodeType === 1
            ? explicitBtn
            : targetOrBtn && targetOrBtn.nodeType === 1
              ? targetOrBtn
              : null;

    const panel = findSolutionPanel(targetOrBtn);
    if (!panel) return;

    const shouldOpen = !(
        panel.classList.contains('show') ||
        panel.classList.contains('is-open') ||
        panel.style.display === 'block'
    );

    panel.classList.toggle('show', shouldOpen);
    panel.classList.toggle('is-open', shouldOpen);
    panel.style.display = shouldOpen ? 'block' : 'none';

    if (btn) {
        const showLabel = btn.dataset.showText || 'Show Solution';
        const hideLabel = btn.dataset.hideText || 'Hide Solution';
        btn.textContent = shouldOpen ? hideLabel : showLabel;
        btn.setAttribute('aria-expanded', String(shouldOpen));
    }

    if (shouldOpen) {
        window.reRenderMath(panel);
    }
};

function ensureFastPrintStyles() {
    if (document.getElementById('fast-print-style')) return;

    const style = document.createElement('style');
    style.id = 'fast-print-style';
    style.textContent = `
        @media print {
            .pdf-action-bar,
            .topic-action-row,
            .solution-toggle,
            .toggle-sol-btn,
            .quick-print-btn,
            .notes-container.print-hidden {
                display: none !important;
            }
            body, .notes-container {
                width: 100% !important;
                max-width: 100% !important;
                margin: 0 !important;
                padding: 0 !important;
                box-shadow: none !important;
            }
            img, svg, mjx-container {
                max-width: 100% !important;
                height: auto !important;
                break-inside: avoid;
                page-break-inside: avoid;
            }
            mjx-container,
            mjx-container * {
                font-weight: 400 !important;
            }
        }
    `;
    document.head.appendChild(style);
}

function runNativePrintWithCleanup(button, cleanupFn) {
    const oldHTML = button ? button.innerHTML : '';
    if (button) {
        button.disabled = true;
        button.textContent = 'Opening...';
    }

    let cleaned = false;
    const finish = () => {
        if (cleaned) return;
        cleaned = true;
        window.removeEventListener('afterprint', finish);
        try {
            cleanupFn();
        } finally {
            if (button) {
                button.disabled = false;
                button.innerHTML = oldHTML;
            }
        }
    };

    window.addEventListener('afterprint', finish, { once: true });

    setTimeout(() => {
        try {
            window.print();
        } catch (_) {
            finish();
        }
        setTimeout(finish, 15000);
    }, 60);
}

window.quickPrintNotes = function quickPrintNotes(button) {
    ensureFastPrintStyles();
    const totalSolutions = document.querySelectorAll('.solution-content, .solution-box').length;
    const restoreSolutions = totalSolutions <= 25 ? setSolutionsOpen(document, true) : () => {};

    runNativePrintWithCleanup(button, restoreSolutions);
};

window.setPrintTopic = function setPrintTopic(topic) {
    document.body.dataset.printTopic = topic || 'all';
};

window.printSelectedTopic = function printSelectedTopic(button) {
    ensureFastPrintStyles();

    const select = document.getElementById('topicPrintSelect');
    const choice = (select ? select.value : 'all').trim();
    const containers = Array.from(document.querySelectorAll('.notes-container'));

    if (!containers.length) {
        alert('No notes found to download.');
        return;
    }

    let targetContainer = null;
    const hiddenContainers = [];

    if (choice !== 'all') {
        const code = choice.toUpperCase();
        const targetHeading = Array.from(document.querySelectorAll('.topic-header h2'))
            .find((h) => h.textContent.toUpperCase().includes(code));

        targetContainer = targetHeading ? targetHeading.closest('.notes-container') : null;
        if (!targetContainer) {
            alert(code + ' was not found.');
            return;
        }

        containers.forEach((c) => {
            if (c !== targetContainer) {
                c.classList.add('print-hidden');
                hiddenContainers.push(c);
            }
        });
    }

    const scope = targetContainer || document;
    const solCount = scope.querySelectorAll('.solution-content, .solution-box').length;
    const restoreSolutions = solCount <= 25 ? setSolutionsOpen(scope, true) : () => {};

    runNativePrintWithCleanup(button, () => {
        restoreSolutions();
        hiddenContainers.forEach((c) => c.classList.remove('print-hidden'));
    });
};

window.downloadNotesPDF = function downloadNotesPDF(button) {
    window.quickPrintNotes(button);
};

document.addEventListener('DOMContentLoaded', () => {
    ensureFastPrintStyles();

    document.querySelectorAll('.solution-toggle, .toggle-sol-btn').forEach((btn) => {
        if (!btn.hasAttribute('aria-expanded')) {
            btn.setAttribute('aria-expanded', 'false');
        }
        if (!btn.hasAttribute('onclick')) {
            btn.addEventListener('click', () => window.toggleSolution(btn));
        }
    });

    document.querySelectorAll('.quick-print-btn').forEach((btn) => {
        if (!btn.hasAttribute('onclick')) {
            btn.addEventListener('click', () => window.quickPrintNotes(btn));
        }
    });

    document.querySelectorAll('.download-pdf-btn').forEach((btn) => {
        if (!btn.hasAttribute('onclick')) {
            btn.addEventListener('click', () => window.downloadNotesPDF(btn));
        }
    });

    document.querySelectorAll('.topic-download-btn').forEach((btn) => {
        if (!btn.hasAttribute('onclick')) {
            btn.addEventListener('click', () => {
                const container =
                    btn.closest('.notes-container') ||
                    btn.closest('.topic-action-row')?.nextElementSibling;
                if (!container) return;

                const containers = Array.from(document.querySelectorAll('.notes-container'));
                const hidden = [];
                containers.forEach((c) => {
                    if (c !== container) {
                        c.classList.add('print-hidden');
                        hidden.push(c);
                    }
                });

                const solCount = container.querySelectorAll('.solution-content, .solution-box').length;
                const restoreSolutions = solCount <= 25 ? setSolutionsOpen(container, true) : () => {};

                runNativePrintWithCleanup(btn, () => {
                    restoreSolutions();
                    hidden.forEach((c) => c.classList.remove('print-hidden'));
                });
            });
        }
    });
});
