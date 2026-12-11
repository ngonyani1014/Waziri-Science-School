// physics_form2.js - MathJax v3 (SVG), Solution Toggles & Two-Column PDF Export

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
            svg: {
                fontCache: 'global',
                scale: 1,
                minScale: 0.85
            }
        };
    }

    if (!document.getElementById('MathJax-script')) {
        const mathjax = document.createElement('script');
        mathjax.id = 'MathJax-script';
        mathjax.async = true;
        mathjax.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-svg.js';
        document.head.appendChild(mathjax);
    }
})();

async function waitForMathJax(timeoutMs = 6000) {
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

function sanitizeFileName(name, fallback = 'Physics_Notes') {
    const cleaned = String(name || fallback)
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '');
    return (cleaned || fallback) + '_2Col.pdf';
}

function ensureHtml2PdfScript() {
    if (typeof window.html2pdf === 'function') {
        return Promise.resolve(true);
    }

    return new Promise((resolve) => {
        const existing = document.getElementById('html2pdf-script');
        if (existing) {
            existing.addEventListener('load', () => resolve(typeof window.html2pdf === 'function'), { once: true });
            existing.addEventListener('error', () => resolve(false), { once: true });
            return;
        }

        const script = document.createElement('script');
        script.id = 'html2pdf-script';
        script.async = true;
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
        script.onload = () => resolve(typeof window.html2pdf === 'function');
        script.onerror = () => resolve(false);
        document.head.appendChild(script);
    });
}

async function waitForImages(container) {
    const imgs = Array.from(container.querySelectorAll('img'));
    await Promise.all(
        imgs.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve) => {
                img.addEventListener('load', resolve, { once: true });
                img.addEventListener('error', resolve, { once: true });
            });
        })
    );
}

async function exportElementToPdf(sourceElement, fileName, button) {
    if (!sourceElement) return;

    const originalText = button ? button.textContent : '';
    if (button) {
        button.disabled = true;
        button.textContent = 'Generating 2-Column PDF...';
    }

    await waitForMathJax();

    const pdfReady = await ensureHtml2PdfScript();
    if (!pdfReady) {
        if (button) {
            button.disabled = false;
            button.textContent = originalText;
        }
        window.print();
        return;
    }

    // Clone into a dedicated wide export stage for crisp two-column rendering
    const stage = document.createElement('div');
    stage.className = 'pdf-export-stage two-column-pdf';

    const clone = sourceElement.cloneNode(true);
    clone.querySelectorAll('.pdf-action-bar, .topic-action-row, .solution-toggle, .toggle-sol-btn, mjx-assistive-mml').forEach((el) => {
        el.remove();
    });

    // Expand all solutions in the exported PDF
    clone.querySelectorAll('.solution-content, .solution-box').forEach((sol) => {
        sol.style.display = 'block';
        sol.classList.add('show', 'is-open');
    });

    stage.appendChild(clone);
    document.body.appendChild(stage);

    try {
        await waitForImages(stage);
        await window.reRenderMath(stage);
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

        const stageWidth = 1060;

        await window.html2pdf()
            .set({
                margin: [8, 8, 8, 8],
                filename: fileName,
                image: { type: 'jpeg', quality: 0.96 },
                html2canvas: {
                    scale: 1.75,
                    useCORS: true,
                    allowTaint: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    scrollX: 0,
                    scrollY: 0,
                    windowWidth: stageWidth
                },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
                pagebreak: {
                    mode: ['css', 'legacy'],
                    avoid: [
                        '.formula-box',
                        '.equation-box',
                        '.law-quote',
                        '.card',
                        '.note-image',
                        '.question-figure',
                        'tr',
                        'h3',
                        'h4'
                    ]
                }
            })
            .from(clone)
            .save();
    } catch (err) {
        console.error('PDF export failed, falling back to print:', err);
        window.print();
    } finally {
        if (stage.parentNode) {
            stage.parentNode.removeChild(stage);
        }
        if (button) {
            button.disabled = false;
            button.textContent = originalText;
        }
    }
}

window.downloadNotesPDF = function downloadNotesPDF(button) {
    const container = document.getElementById('allNotes') || document.querySelector('.notes-container');
    exportElementToPdf(container, 'Physics_Form_5_Notes_2Col.pdf', button);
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

            const rawTitle = topicContainer.getAttribute('data-pdf-title') || 'Physics_Topic_Notes';
            const fileName = sanitizeFileName(rawTitle, 'Physics_Topic_Notes');
            exportElementToPdf(topicContainer, fileName, btn);
        });
    });
});
