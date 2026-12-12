// physics_form2.js - MathJax v3 (SVG), Solution Toggles, Topic Print & 2-Column PDF Export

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

let activePrintCleanup = null;

function normalizeMathWeight(root = document) {
    root.querySelectorAll('.formula-box, .equation-box, mjx-container, mjx-container *').forEach((el) => {
        if (el.style) {
            el.style.fontWeight = '400';
        }
    });
}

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
        normalizeMathWeight(targetEl || document);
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

function getTopicContainers() {
    return Array.from(document.querySelectorAll('#allNotes .notes-container, .notes-container'));
}

function resolveSelectedTopicContainers(selectedValue = 'all') {
    const containers = getTopicContainers();
    if (!selectedValue || selectedValue === 'all') {
        return containers;
    }

    const matched = containers.filter((el) => {
        if (el.id === selectedValue) return true;
        if (el.dataset.topic === selectedValue) return true;
        const headingText = el.querySelector('.topic-header h2')?.textContent || '';
        return headingText.toUpperCase().includes(String(selectedValue).toUpperCase());
    });

    return matched.length ? matched : containers;
}

window.setPrintTopic = function setPrintTopic(topicId) {
    const select = document.getElementById('topicPrintSelect');
    const chosen = topicId || (select ? select.value : 'all');
    if (select && select.value !== chosen) {
        select.value = chosen;
    }
    document.body.setAttribute('data-selected-topic', chosen);
};

function applyTopicPrintFilter(selectedValue) {
    const allContainers = getTopicContainers();
    const selectedContainers = new Set(resolveSelectedTopicContainers(selectedValue));

    allContainers.forEach((container) => {
        const isSelected = selectedContainers.has(container);
        container.classList.toggle('print-skip-topic', !isSelected);
    });
}

function clearTopicPrintFilter() {
    getTopicContainers().forEach((container) => {
        container.classList.remove('print-skip-topic');
    });
}

window.printSelectedTopic = function printSelectedTopic(button) {
    const select = document.getElementById('topicPrintSelect');
    const selectedTopic = select ? select.value : 'all';
    const btn =
        button ||
        document.querySelector('.pdf-action-bar .quick-print-btn') ||
        null;

    const oldText = btn ? btn.textContent : '';
    if (btn) {
        btn.disabled = true;
        btn.textContent = 'Opening Print...';
    }

    if (typeof activePrintCleanup === 'function') {
        activePrintCleanup();
        activePrintCleanup = null;
    }

    applyTopicPrintFilter(selectedTopic);
    const restoreSolutions = setSolutionsOpen(document, true);
    normalizeMathWeight(document);

    activePrintCleanup = () => {
        clearTopicPrintFilter();
        restoreSolutions();
        normalizeMathWeight(document);
        if (btn) {
            btn.disabled = false;
            btn.textContent = oldText;
        }
        activePrintCleanup = null;
    };

    try {
        window.print();
    } finally {
        // Defer cleanup slightly so print preview captures expanded solutions and filtered topics
        setTimeout(() => {
            if (typeof activePrintCleanup === 'function') {
                activePrintCleanup();
            }
        }, 250);
    }
};

window.quickPrintNotes = function quickPrintNotes(button) {
    window.printSelectedTopic(button);
};

function makePdfFileName(title, fallback = 'Physics_Notes') {
    const clean = String(title || fallback)
        .trim()
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^_+|_+$/g, '');
    return `${clean || fallback}_2Col.pdf`;
}

function loadHtml2Pdf(timeoutMs = 4000) {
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

async function waitForImages(root, timeoutMs = 2000) {
    const imgs = Array.from(root.querySelectorAll('img'));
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

function createExportStage(elements) {
    const stage = document.createElement('div');
    stage.className = 'pdf-export-stage two-column-pdf';
    stage.setAttribute('aria-hidden', 'true');
    stage.style.cssText = [
        'position:fixed',
        'left:0',
        'top:0',
        'width:1000px',
        'opacity:0.01',
        'pointer-events:none',
        'z-index:9999',
        'background:#ffffff'
    ].join(';');

    elements.forEach((el) => {
        const clone = el.cloneNode(true);
        clone
            .querySelectorAll(
                '.pdf-action-bar, .topic-action-row, .solution-toggle, .toggle-sol-btn, .quick-print-btn, mjx-assistive-mml'
            )
            .forEach((node) => node.remove());

        setSolutionsOpen(clone, true);
        normalizeMathWeight(clone);
        stage.appendChild(clone);
    });

    document.body.appendChild(stage);
    return stage;
}

async function downloadPdfDirect(elements, fileName, button) {
    const list = (Array.isArray(elements) ? elements : [elements]).filter(Boolean);
    if (!list.length) return;

    const oldText = button ? button.textContent : '';
    if (button) {
        button.disabled = true;
        button.textContent = 'Generating PDF...';
    }

    const ready = await loadHtml2Pdf();
    if (!ready) {
        if (button) {
            button.disabled = false;
            button.textContent = oldText;
        }
        window.quickPrintNotes(button);
        return;
    }

    const stage = createExportStage(list);

    try {
        await waitForImages(stage);
        if (!stage.querySelector('mjx-container[jax="SVG"]')) {
            await window.reRenderMath(stage);
        }
        normalizeMathWeight(stage);
        await new Promise((resolve) => requestAnimationFrame(resolve));

        await window.html2pdf()
            .set({
                margin: [8, 8, 8, 8],
                filename: fileName,
                image: { type: 'jpeg', quality: 0.75 },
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
        console.error('Direct PDF export error:', err);
        window.quickPrintNotes(button);
    } finally {
        if (stage.parentNode) {
            stage.parentNode.removeChild(stage);
        }
        if (button) {
            button.disabled = false;
            button.textContent = oldText;
        }
    }
}

window.downloadNotesPDF = function downloadNotesPDF(button) {
    const select = document.getElementById('topicPrintSelect');
    const selectedTopic = select ? select.value : 'all';
    const containers = resolveSelectedTopicContainers(selectedTopic);
    const target = containers.length ? containers : document.getElementById('allNotes');
    const title = containers[0]?.getAttribute('data-pdf-title') || 'Physics_Notes';
    downloadPdfDirect(target, makePdfFileName(title, 'Physics_Notes'), button);
};

window.addEventListener('afterprint', () => {
    if (typeof activePrintCleanup === 'function') {
        activePrintCleanup();
    } else {
        clearTopicPrintFilter();
        normalizeMathWeight(document);
    }
});

document.addEventListener('DOMContentLoaded', () => {
    normalizeMathWeight(document);

    document.querySelectorAll('.solution-toggle, .toggle-sol-btn').forEach((btn) => {
        if (!btn.hasAttribute('aria-expanded')) {
            btn.setAttribute('aria-expanded', 'false');
        }
        if (!btn.hasAttribute('onclick')) {
            btn.addEventListener('click', () => window.toggleSolution(btn));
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

                const title = container.getAttribute('data-pdf-title') || 'Physics_Topic_Notes';
                downloadPdfDirect(container, makePdfFileName(title, 'Physics_Topic_Notes'), btn);
            });
        }
    });
});
