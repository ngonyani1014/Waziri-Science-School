// physics_form2.js - Fast Two-Column PDF Export, Quick Print, MathJax v3 (SVG) & Solution Toggles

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
        const script = document.createElement('script');
        script.id = 'MathJax-script';
        script.async = true;
        script.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-svg.js';
        document.head.appendChild(script);
    }
})();

async function waitForMathJax(timeoutMs = 3500) {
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

async function waitForImages(container, timeoutMs = 1500) {
    const imgs = Array.from(container.querySelectorAll('img'));
    if (!imgs.length) return;

    await Promise.race([
        Promise.all(
            imgs.map((img) => {
                if (img.complete) return Promise.resolve();
                return new Promise((resolve) => {
                    img.addEventListener('load', resolve, { once: true });
                    img.addEventListener('error', resolve, { once: true });
                });
            })
        ),
        new Promise((resolve) => setTimeout(resolve, timeoutMs))
    ]);
}

function resolveSolutionPanel(targetOrBtn) {
    if (typeof targetOrBtn === 'string') {
        return document.getElementById(targetOrBtn);
    }

    const btn = targetOrBtn && targetOrBtn.nodeType === 1 ? targetOrBtn : null;
    if (!btn) return null;

    if (btn.nextElementSibling && btn.nextElementSibling.matches('.solution-content, .solution-box')) {
        return btn.nextElementSibling;
    }

    const wrapper = btn.closest('.example-box, .question-box, .card, article, section, div') || document;
    return wrapper.querySelector('.solution-content, .solution-box');
}

function setSolutionState(panel, btn, isOpen) {
    if (!panel) return;

    if (panel.classList.contains('solution-content')) {
        panel.style.display = '';
        panel.classList.toggle('show', isOpen);
        panel.classList.toggle('is-open', isOpen);
    } else {
        panel.style.display = isOpen ? 'block' : 'none';
        panel.setAttribute('data-collapsed', String(!isOpen));
        panel.classList.toggle('show', isOpen);
        panel.classList.toggle('is-open', isOpen);
    }

    if (btn) {
        const showText = btn.dataset.showText || 'Show Solution';
        const hideText = btn.dataset.hideText || 'Hide Solution';
        btn.textContent = isOpen ? hideText : showText;
        btn.setAttribute('aria-expanded', String(isOpen));
    }

    if (isOpen) {
        window.reRenderMath(panel);
    }
}

window.toggleSolution = function toggleSolution(targetOrBtn, explicitBtn) {
    const btn =
        explicitBtn && explicitBtn.nodeType === 1
            ? explicitBtn
            : targetOrBtn && targetOrBtn.nodeType === 1
              ? targetOrBtn
              : null;

    const panel = resolveSolutionPanel(targetOrBtn);
    if (!panel) return;

    const isCurrentlyOpen =
        panel.classList.contains('show') ||
        panel.classList.contains('is-open') ||
        panel.style.display === 'block';

    setSolutionState(panel, btn, !isCurrentlyOpen);
};

window.quickPrintNotes = function quickPrintNotes(button) {
    const originalText = button ? button.textContent : '';
    if (button) {
        button.disabled = true;
        button.textContent = 'Opening Print...';
    }

    const panels = Array.from(document.querySelectorAll('.solution-content, .solution-box'));
    const prevStates = panels.map((panel) => ({
        panel,
        hadShow: panel.classList.contains('show'),
        hadIsOpen: panel.classList.contains('is-open'),
        prevDisplay: panel.style.display
    }));

    panels.forEach((panel) => {
        panel.classList.add('show', 'is-open');
        panel.style.display = 'block';
    });

    try {
        window.print();
    } finally {
        prevStates.forEach(({ panel, hadShow, hadIsOpen, prevDisplay }) => {
            panel.classList.toggle('show', hadShow);
            panel.classList.toggle('is-open', hadIsOpen);
            panel.style.display = prevDisplay;
        });

        if (button) {
            button.disabled = false;
            button.textContent = originalText;
        }
    }
};

function sanitizeFileName(name, fallback = 'Physics_Notes') {
    const cleaned = String(name || fallback)
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '');
    return `${cleaned || fallback}_2Col.pdf`;
}

function ensureHtml2PdfScript(timeoutMs = 3500) {
    if (typeof window.html2pdf === 'function') {
        return Promise.resolve(true);
    }

    return Promise.race([
        new Promise((resolve) => {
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
        }),
        new Promise((resolve) => setTimeout(() => resolve(typeof window.html2pdf === 'function'), timeoutMs))
    ]);
}

function buildPdfStage(sourceElements) {
    const stage = document.createElement('div');
    stage.className = 'pdf-export-stage two-column-pdf';
    stage.setAttribute('aria-hidden', 'true');

    stage.style.position = 'fixed';
    stage.style.left = '0';
    stage.style.top = '0';
    stage.style.width = '1000px';
    stage.style.opacity = '0.01';
    stage.style.pointerEvents = 'none';
    stage.style.zIndex = '9999';
    stage.style.background = '#ffffff';

    sourceElements.forEach((el) => {
        const clone = el.cloneNode(true);
        clone
            .querySelectorAll('.pdf-action-bar, .topic-action-row, .solution-toggle, .toggle-sol-btn, .quick-print-btn, mjx-assistive-mml')
            .forEach((node) => node.remove());

        clone.querySelectorAll('.solution-content, .solution-box').forEach((sol) => {
            sol.style.display = 'block';
            sol.classList.add('show', 'is-open');
        });

        stage.appendChild(clone);
    });

    document.body.appendChild(stage);
    return stage;
}

async function exportElementsToPdf(sourceElements, fileName, button) {
    const validElements = (Array.isArray(sourceElements) ? sourceElements : [sourceElements]).filter(Boolean);
    if (!validElements.length) return;

    const originalText = button ? button.textContent : '';
    if (button) {
        button.disabled = true;
        button.textContent = 'Generating PDF...';
    }

    const pdfReady = await ensureHtml2PdfScript();
    if (!pdfReady) {
        if (button) {
            button.disabled = false;
            button.textContent = originalText;
        }
        window.print();
        return;
    }

    const stage = buildPdfStage(validElements);

    try {
        await waitForImages(stage);

        if (!stage.querySelector('mjx-container[jax="SVG"]')) {
            await window.reRenderMath(stage);
        }

        await new Promise((resolve) => requestAnimationFrame(resolve));

        await window.html2pdf()
            .set({
                margin: [8, 8, 8, 8],
                filename: fileName,
                image: { type: 'jpeg', quality: 0.72 },
                html2canvas: {
                    scale: 1,
                    useCORS: true,
                    allowTaint: true,
                    logging: false,
                    backgroundColor: '#ffffff',
                    scrollX: 0,
                    scrollY: 0,
                    windowWidth: 1000,
                    foreignObjectRendering: false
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
            .from(stage)
            .save();
    } catch (err) {
        console.error('Fast PDF export fell back to print:', err);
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
    const allContainers = Array.from(document.querySelectorAll('.notes-container'));
    const firstTopic = allContainers[0];
    const target = allContainers.length ? allContainers : document.getElementById('allNotes');
    const rawTitle = firstTopic ? firstTopic.getAttribute('data-pdf-title') : 'Physics_Notes';
    exportElementsToPdf(target, sanitizeFileName(rawTitle, 'Physics_Notes'), button);
};

document.addEventListener('DOMContentLoaded', () => {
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
                const topicContainer =
                    btn.closest('.notes-container') ||
                    btn.closest('.topic-action-row')?.nextElementSibling;
                if (!topicContainer) return;

                const rawTitle = topicContainer.getAttribute('data-pdf-title') || 'Physics_Topic_Notes';
                exportElementsToPdf(topicContainer, sanitizeFileName(rawTitle, 'Physics_Topic_Notes'), btn);
            });
        }
    });
});
