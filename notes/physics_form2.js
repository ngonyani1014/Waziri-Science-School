// script.js - Dynamic MathJax Integration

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
window.reRenderMath = function() {
    if (window.MathJax && window.MathJax.typesetPromise) {
        window.MathJax.typesetPromise().catch(function(err) {
            console.error('MathJax typeset error:', err);
        });
    }
};
