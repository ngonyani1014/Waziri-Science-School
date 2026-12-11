// physics_form2.js - Dynamic MathJax Integration & Solution Toggle

(function loadMathJax() {
    // 1. Configure MathJax before loading
    window.MathJax = {
        tex: {
            inlineMath: [['$', '$'], ['\\(', '\\)']],
            displayMath: [['$$', '$$'], ['\\[', '\\]']],
            packages: {'[+]': ['ams', 'newcommand', 'configmacros', 'action']}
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

    // 2. Load Polyfill script
    var polyfill = document.createElement('script');
    polyfill.src = 'https://polyfill.io/v3/polyfill.min.js?features=es6';
    document.head.appendChild(polyfill);

    // 3. Load MathJax v3 script asynchronously
    var mathjax = document.createElement('script');
    mathjax.id = 'MathJax-script';
    mathjax.async = true;
    mathjax.src = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js';
    document.head.appendChild(mathjax);
})();

// 4. Helper function to re-render equations when content is updated dynamically
window.reRenderMath = function(targetEl) {
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
        var targets = targetEl ? [targetEl] : undefined;
        window.MathJax.typesetPromise(targets).catch(function(err) {
            console.error('MathJax typeset error:', err);
        });
    }
};

// 5. Toggle solution visibility
window.toggleSolution = function(button) {
    if (!button) return;

    var solutionBox = button.nextElementSibling;
    if (!solutionBox || !solutionBox.classList.contains('solution-content')) {
        var parentBox = button.closest('.example-box');
        solutionBox = parentBox ? parentBox.querySelector('.solution-content') : null;
    }

    if (!solutionBox) return;

    var isVisible = solutionBox.classList.toggle('show');
    button.textContent = isVisible ? 'Hide Solution' : 'Show Solution';

    if (isVisible && typeof window.reRenderMath === 'function') {
        window.reRenderMath(solutionBox);
    }
};
function downloadNotesPDF() {
    const originalTitle = document.title;
    // Sets the suggested filename when the user clicks "Save as PDF"
    document.title = "Physics_Form_5_Notes_Fluid_Mechanics_and_Waves";
    window.print();
    document.title = originalTitle;
}
    function toggleSolution(target, btn) {
        const panel = typeof target === 'string'
            ? document.getElementById(target)
            : (btn ? btn.nextElementSibling : null);
        if (!panel) return;
        const isOpen = panel.style.display === 'block';
        panel.style.display = isOpen ? 'none' : 'block';
        if (btn) {
            btn.textContent = isOpen ? 'Show Solution' : 'Hide Solution';
        }
    }
    document.getElementById('downloadPdfBtn').addEventListener('click', function () {
        window.print();
    });
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
    document.getElementById('downloadPdfBtn').addEventListener('click', function () {
        const notesElement = document.querySelector('.notes-container');
        html2pdf()
            .set({
                margin: 10,
                filename: 'Physics_Form_5_Notes.pdf',
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            })
            .from(notesElement)
            .save();
    });
