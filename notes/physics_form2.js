// physics_form2.js - MathJax v3 Loader, Solution Toggles & PDF Export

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
                minScale: 0.8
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

window.reRenderMath = async function reRenderMath(targetEl) {
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
        try {
            const targets = targetEl ? [targetEl] : undefined;
            await window.MathJax.typesetPromise(targets);
        } catch (err) {
            console.error('MathJax typeset error:', err);
        }
    }
};

// Supports both toggleSolution(this) and toggleSolution('sol-id', this)
window.toggleSolution = function toggleSolution(targetOrBtn, maybeBtn) {
    let panel = null;
    let btn = null;

    if (typeof targetOrBtn === 'string') {
        panel = document.getElementById(targetOrBtn);
        btn = maybeBtn || null;
    } else if (targetOrBtn && targetOrBtn.nodeType === 1) {
        btn = targetOrBtn;
        panel = btn.nextElementSibling;
        if (!panel || (!panel.classList.contains('solution-content') && !panel.classList.contains('solution-box'))) {
            const parentBox = btn.closest('.example-box, .question-box');
            panel = parentBox ? parentBox.querySelector('.solution-content, .solution-box') : null;
        }
    }

    if (!panel) return;

    const usesClassToggle = panel.classList.contains('solution-content') && !panel.style.display;
    let isOpen;

    if (usesClassToggle) {
        isOpen = panel.classList.toggle('show');
    } else {
        const currentlyOpen = panel.style.display === 'block' || panel.classList.contains('show');
        panel.style.display = currentlyOpen ? 'none' : 'block';
        panel.classList.toggle('show', !currentlyOpen);
        isOpen = !currentlyOpen;
    }

    if (btn) {
        btn.textContent = isOpen ? 'Hide Solution' : 'Show Solution';
    }

    if (isOpen) {
        window.reRenderMath(panel);
    }
};

function sanitizeFileName(name, fallback = 'Physics_Notes') {
    const cleaned = String(name || fallback)
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '');
    return (cleaned || fallback) + '.pdf';
}

async function exportElementToPdf(element, fileName, button) {
    if (!element) return;

    if (typeof window.html2pdf !== 'function') {
        window.print();
        return;
    }

    const originalText = button ? button.textContent : '';
    if (button) {
        button.disabled = true;
        button.textContent = 'Preparing PDF...';
    }

    await window.reRenderMath(element);

    const hiddenElements = [];
    element.querySelectorAll('.pdf-action-bar, .topic-action-row, .solution-toggle, .toggle-sol-btn').forEach((el) => {
        hiddenElements.push({ el, prevDisplay: el.style.display });
        el.style.display = 'none';
    });

    try {
        await window.html2pdf()
            .set({
                margin: 8,
                filename: fileName,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, logging: false },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            })
            .from(element)
            .save();
    } catch (err) {
        console.error('PDF export failed, falling back to print:', err);
        window.print();
    } finally {
        hiddenElements.forEach(({ el, prevDisplay }) => {
            el.style.display = prevDisplay;
        });
        if (button) {
            button.disabled = false;
            button.textContent = originalText;
        }
    }
}

window.downloadNotesPDF = function downloadNotesPDF(button) {
    const container = document.getElementById('allNotes') || document.querySelector('.notes-container');
    exportElementToPdf(container, 'Physics_Form_5_Notes_Fluid_Mechanics_and_Waves.pdf', button);
};

document.addEventListener('DOMContentLoaded', function () {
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

            const rawTitle = topicContainer.getAttribute('data-pdf-title') || 'Physics_Topic_Notes';
            const fileName = sanitizeFileName(rawTitle, 'Physics_Topic_Notes');
            exportElementToPdf(topicContainer, fileName, btn);
        });
    });
});
