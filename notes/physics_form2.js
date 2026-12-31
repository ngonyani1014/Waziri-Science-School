// physics_form2.js - MathJax v3 (SVG), Solution Toggles, Quick Print & 2-Column PDF Export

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

window.quickPrintNotes = function quickPrintNotes(button) {
    const oldText = button ? button.textContent : '';
    if (button) {
        button.disabled = true;
        button.textContent = 'Opening Print...';
    }

    const restore = setSolutionsOpen(document, true);

    try {
        window.print();
    } finally {
        restore();
        if (button) {
            button.disabled = false;
            button.textContent = oldText;
        }
    }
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
    const containers = Array.from(document.querySelectorAll('.notes-container'));
    const target = containers.length ? containers : document.getElementById('allNotes');
    const title = containers[0]?.getAttribute('data-pdf-title') || 'Physics_Notes';
    downloadPdfDirect(target, makePdfFileName(title, 'Physics_Notes'), button);
};
window.setPrintTopic = function () {};

window.printSelectedTopic = async function (button) {
    const select = document.getElementById('topicPrintSelect');
    const choice = select ? select.value : 'all';

    let sources = [];
    let title = 'Physics_Notes';

    if (choice === 'all') {
        const allNotes = document.getElementById('allNotes');
        if (allNotes) {
            const containers = Array.from(allNotes.querySelectorAll('.notes-container'));
            sources = containers.length ? containers : [allNotes];
        } else {
            sources = Array.from(document.querySelectorAll('.notes-container'));
        }
        title = sources[0]?.getAttribute('data-pdf-title') || 'All_Physics_Notes';
    } else {
        const code = choice.trim().toUpperCase(); // e.g. TOPIC-05
        const heading = Array.from(document.querySelectorAll('.topic-header h2'))
            .find((h) => h.textContent.toUpperCase().includes(code));

        if (!heading) {
            alert(code + ' was not found.');
            return;
        }

        const container = heading.closest('.notes-container');
        if (!container) {
            alert('Notes container for ' + code + ' was not found.');
            return;
        }

        sources = [container];
        title = container.getAttribute('data-pdf-title') || code;
    }

    if (!sources.length) {
        alert('No notes found to download.');
        return;
    }

    // Keep MathJax SVG + normal-weight formula styling inside the export stage
    const stageStyle = document.getElementById('pdf-export-mathjax-fix');
    if (!stageStyle) {
        const style = document.createElement('style');
        style.id = 'pdf-export-mathjax-fix';
        style.textContent = `
            .pdf-export-stage .notes-container {
                max-width: 1000px !important;
                padding: 10px 12px !important;
            }
            .pdf-export-stage mjx-container,
            .pdf-export-stage mjx-container * {
                font-weight: 400 !important;
            }
        `;
        document.head.appendChild(style);
    }

    await downloadPdfDirect(sources, makePdfFileName(title, 'Physics_Notes'), button);
};
window.setPrintTopic = function () {};

window.printSelectedTopic = async function (button) {
    const select = document.getElementById('topicPrintSelect');
    const choice = select ? select.value : 'all';

    let sources = [];
    let title = 'Physics_Notes';

    if (choice === 'all') {
        const allNotes = document.getElementById('allNotes');
        if (allNotes) {
            const containers = Array.from(allNotes.querySelectorAll('.notes-container'));
            sources = containers.length ? containers : [allNotes];
        } else {
            sources = Array.from(document.querySelectorAll('.notes-container'));
        }
        title = sources[0]?.getAttribute('data-pdf-title') || 'All_Physics_Notes';
    } else {
        const code = choice.trim().toUpperCase(); // e.g. TOPIC-05
        const heading = Array.from(document.querySelectorAll('.topic-header h2'))
            .find((h) => h.textContent.toUpperCase().includes(code));

        if (!heading) {
            alert(code + ' was not found.');
            return;
        }

        const container = heading.closest('.notes-container');
        if (!container) {
            alert('Notes container for ' + code + ' was not found.');
            return;
        }

        sources = [container];
        title = container.getAttribute('data-pdf-title') || code;
    }

    if (!sources.length) {
        alert('No notes found to download.');
        return;
    }

    // Keep MathJax SVG + normal-weight formula styling inside the export stage
    const stageStyle = document.getElementById('pdf-export-mathjax-fix');
    if (!stageStyle) {
        const style = document.createElement('style');
        style.id = 'pdf-export-mathjax-fix';
        style.textContent = `
            .pdf-export-stage .notes-container {
                max-width: 1000px !important;
                padding: 10px 12px !important;
            }
            .pdf-export-stage mjx-container,
            .pdf-export-stage mjx-container * {
                font-weight: 400 !important;
            }
        `;
        document.head.appendChild(style);
    }

    await downloadPdfDirect(sources, makePdfFileName(title, 'Physics_Notes'), button);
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
                const container =
                    btn.closest('.notes-container') ||
                    btn.closest('.topic-action-row')?.nextElementSibling;
                if (!container) return;

                const title = container.getAttribute('data-pdf-title') || 'Physics_Topic_Notes';
                downloadPdfDirect(container, makePdfFileName(title, 'Physics_Topic_Notes'), btn);
                window.setPrintTopic = function () {}; // value is read when printing

window.printSelectedTopic = async function (button) {
    const choice = document.getElementById('topicPrintSelect').value;
    let source = document.getElementById('allNotes');

    if (choice !== 'all') {
        const code = choice.toUpperCase(); // e.g. TOPIC-05
        const heading = Array.from(document.querySelectorAll('.topic-header h2'))
            .find(h => h.textContent.includes(code));
        if (!heading) return alert(code + ' was not found.');
        source = heading.closest('.notes-container');
    }

    const label = button.innerHTML; // keeps the icon
    button.disabled = true;
    button.textContent = 'Preparing...';

    document.getElementById('printStage')?.remove();
    const stage = source.cloneNode(true);
    stage.id = 'printStage';
    stage.querySelectorAll('.pdf-action-bar').forEach(el => el.remove());
    setSolutionsOpen(stage, true);
    document.body.appendChild(stage);
    document.body.classList.add('printing-topic');

    await waitForImages(stage, 5000);
    button.disabled = false;
    button.innerHTML = label;
    window.print();
};
            });
        }
    });
});
