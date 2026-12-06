// script.js - Dynamic MathJax Integration & Interactive Exercise Controller

(function () {
    "use strict";

    const pendingMathTargets = new Set();

    // 1. Configure MathJax v3 before loading the script
    window.MathJax = {
        tex: {
            inlineMath: [["$", "$"], ["\\(", "\\)"]],
            displayMath: [["$$", "$$"], ["\\[", "\\]"]],
            processEscapes: true,
            packages: { "[+]": ["ams", "newcommand", "configmacros", "action"] }
        },
        options: {
            skipHtmlTags: ["script", "noscript", "style", "textarea", "pre", "code"]
        },
        chtml: {
            scale: 1,
            minScale: 0.8
        },
        svg: {
            fontCache: "global"
        },
        startup: {
            pageReady: function () {
                return window.MathJax.startup.defaultPageReady().then(function () {
                    if (pendingMathTargets.size > 0) {
                        const targets = Array.from(pendingMathTargets);
                        pendingMathTargets.clear();
                        return window.MathJax.typesetPromise(targets);
                    }
                });
            }
        }
    };

    // 2. Load MathJax v3 asynchronously if not already present on the page
    if (!document.getElementById("MathJax-script")) {
        const mathjaxScript = document.createElement("script");
        mathjaxScript.id = "MathJax-script";
        mathjaxScript.async = true;
        mathjaxScript.src = "https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-mml-chtml.js";
        mathjaxScript.onerror = function () {
            console.warn("MathJax failed to load; check network connection.");
        };
        document.head.appendChild(mathjaxScript);
    }

    // 3. Public helper to re-render math across the full document or specific elements
    window.reRenderMath = function (targets) {
        if (!window.MathJax || typeof window.MathJax.typesetPromise !== "function") {
            if (Array.isArray(targets)) {
                targets.forEach(function (el) {
                    if (el) pendingMathTargets.add(el);
                });
            } else if (targets) {
                pendingMathTargets.add(targets);
            }
            return Promise.resolve();
        }

        const promise = targets
            ? window.MathJax.typesetPromise(Array.isArray(targets) ? targets : [targets])
            : window.MathJax.typesetPromise();

        return promise.catch(function (err) {
            console.error("MathJax typeset error:", err);
        });
    };

    // 4. Toggle practice question solutions and typeset newly revealed equations
    window.toggleSolution = function (solutionId, buttonEl) {
        const solutionEl = document.getElementById(solutionId);
        if (!solutionEl) return;

        const isVisible = solutionEl.classList.toggle("is-visible");
        solutionEl.style.display = isVisible ? "block" : "none";

        const btn = buttonEl || document.querySelector('[aria-controls="' + solutionId + '"]');
        if (btn) {
            btn.textContent = isVisible ? "Hide Solution" : "Show Solution";
            btn.setAttribute("aria-expanded", String(isVisible));
        }

        if (isVisible) {
            window.reRenderMath(solutionEl);
        }
    };

    // 5. Initialize solution visibility and accessibility attributes on DOM load
    document.addEventListener("DOMContentLoaded", function () {
        const buttons = document.querySelectorAll(".toggle-sol-btn, .solution-toggle");

        buttons.forEach(function (btn, index) {
            let targetId = btn.getAttribute("aria-controls");

            if (!targetId) {
                const onclickAttr = btn.getAttribute("onclick") || "";
                const match = onclickAttr.match(/toggleSolution\(\s*['"]([^'"]+)['"]/);
                if (match && match[1]) {
                    targetId = match[1];
                    btn.setAttribute("aria-controls", targetId);
                }
            }

            if (!targetId) {
                const nextSolution = btn.nextElementSibling;
                if (nextSolution && nextSolution.classList.contains("hidden-solution")) {
                    targetId = nextSolution.id || "auto-solution-" + (index + 1);
                    nextSolution.id = targetId;
                    btn.setAttribute("aria-controls", targetId);
                }
            }

            const targetEl = targetId ? document.getElementById(targetId) : null;
            const initiallyOpen = targetEl ? targetEl.classList.contains("is-visible") : false;

            if (targetEl) {
                targetEl.style.display = initiallyOpen ? "block" : "none";
            }

            btn.setAttribute("aria-expanded", String(initiallyOpen));
            btn.textContent = initiallyOpen ? "Hide Solution" : "Show Solution";
        });

        // Hide broken image icons gracefully if a diagram filename has not been uploaded yet
        document.querySelectorAll("img.note-image").forEach(function (img) {
            img.addEventListener("error", function () {
                const figure = img.closest("figure");
                if (figure) {
                    figure.style.display = "none";
                } else {
                    img.style.display = "none";
                }
            }, { once: true });
        });
    });
})();
