// physics_form2.js - MathJax v3, Solution Toggles & Artifact-Free PDF Export

(function initMathJax() {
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
            chtml: {
                scale: 1,
                minScale: 0.85,
                matchFontHeight: true
            },
            svg: {
                fontCache: 'global'
            }
        };
    }

    if (!document.getElementById('MathJax-script')) {
        const mathjax = document.createElement('script');
        mathjax.id = 'MathJax-script';
        mathjax.async = true;
        mathjax.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
        document.head.appendChild(mathjax);
    }
})();

async function waitForMathJax(timeoutMs = 5000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
        if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
            if (window.MathJax.startup && window.MathJax.startup.promise) {
                try {
                    await window.MathJax.startup.promise;
                } catch (_) {}
            }
            return true;
        }
        await new Promise((resolve) => setTimeout(resolve, 60));
    }
    return Boolean(window.MathJax && typeof window.MathJax.typesetPromise === 'function');
}

window.reRenderMath = async function reRenderMath(targetEl) {
    const ready = await waitForMathJax();
    if (!ready) return;

    try {
        const targets = targetEl ? [targetEl] : undefined;
        await window.MathJax.typesetPromise(targets);
    } catch (err) {
        console.error('MathJax typeset error:', err);
    }
};

function resolveButton(explicitBtn) {
    if (explicitBtn && explicitBtn.nodeType === 1) return explicitBtn;
    if (typeof window.event !== 'undefined' && window.event && window.event.target) {
        return window.event.target.closest('button');
    }
    return null;
}

// Supports both toggleSolution(this) and toggleSolution('sol-id', this)
window.toggleSolution = function toggleSolution(targetOrBtn, maybeBtn) {
    let panel = null;
    let btn = resolveButton(maybeBtn);

    if (typeof targetOrBtn === 'string') {
        panel = document.getElementById(targetOrBtn);
    } else if (targetOrBtn && targetOrBtn.nodeType === 1) {
        btn = targetOrBtn;
        panel = btn.nextElementSibling;
        if (!panel || (!panel.classList.contains('solution-content') && !panel.classList.contains('solution-box'))) {
            const parentBox = btn.closest('.example-box, .question-box, article');
            panel = parentBox ? parentBox.querySelector('.solution-content, .solution-box') : null;
        }
    }

    if (!panel) return;

    let isOpen;

    if (panel.classList.contains('solution-content')) {
        panel.style.display = '';
        isOpen = panel.classList.toggle('show');
        panel.classList.toggle('is-open', isOpen);
    } else {
        const currentlyHidden = panel.style.display === 'none' || panel.getAttribute('data-collapsed') === 'true';
        isOpen = currentlyHidden;
        panel.style.display = isOpen ? 'block' : 'none';
        panel.setAttribute('data-collapsed', String(!isOpen));
        panel.classList.toggle('show', isOpen);
    }

    if (btn) {
        btn.textContent = isOpen ? 'Hide Solution' : 'Show Solution';
        btn.setAttribute('aria-expanded', String(isOpen));
    }

    if (isOpen) {
        window.reRenderMath(panel);
    }
};

async function printTargetElement(targetElement, button) {
    if (!targetElement) return;

    const originalText = button ? button.textContent : '';
    const originalTitle = document.title;

    if (button) {
        button.disabled = true;
        button.textContent = 'Preparing PDF...';
    }

    const pdfTitle = targetElement.getAttribute('data-pdf-title');
    if (pdfTitle) {
        document.title = pdfTitle;
    }

    const allContainers = Array.from(document.querySelectorAll('.notes-container'));
    const isSingleTopic = targetElement.classList.contains('notes-container');

    if (isSingleTopic) {
        allContainers.forEach((container) => {
            if (container !== targetElement) {
                container.classList.add('skip-print');
            }
        });
    }

    const openedSolutions = [];
    targetElement.querySelectorAll('.solution-content').forEach((sol) => {
        if (!sol.classList.contains('show') && !sol.classList.contains('is-open')) {
            sol.classList.add('show', 'is-open', 'print-temp-open');
            openedSolutions.push(sol);
        }
    });

    await window.reRenderMath(targetElement);
    await new Promise((resolve) => setTimeout(resolve, 150));

    window.print();

    setTimeout(() => {
        openedSolutions.forEach((sol) => {
            sol.classList.remove('show', 'is-open', 'print-temp-open');
        });
        allContainers.forEach((container) => container.classList.remove('skip-print'));
        document.title = originalTitle;
        if (button) {
            button.disabled = false;
            button.textContent = originalText;
        }
    }, 250);
}

window.downloadNotesPDF = function downloadNotesPDF(button) {
    const container = document.getElementById('allNotes') || document.querySelector('.notes-container');
    printTargetElement(container, button);
};

document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.solution-toggle, .toggle-sol-btn').forEach((btn) => {
        if (!btn.hasAttribute('aria-expanded')) {
            btn.setAttribute('aria-expanded', 'false');
        }
    });

    const allPdfBtn = document.getElementById('downloadPdfBtn');
    if (allPdfBtn) {
        allPdfBtn.addEventListener('click', function () {
            window.downloadNotesPDF(allPdfBtn);
        });
    }

    document.querySelectorAll('.topic-download-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
            const topicContainer = btn.closest('.notes-container');
            if (!topicContainer) return;
            printTargetElement(topicContainer, btn);
        });
    });
});
