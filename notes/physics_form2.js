/* ==========================================
   physics_form2.css - Physics Notes Stylesheet
   ========================================== */

*,
*::before,
*::after {
    box-sizing: border-box;
}

body {
    font-family: Arial, Helvetica, sans-serif;
    background-color: #f4f6f9;
    margin: 0;
    padding: 20px 10px;
    color: #1a202c;
    line-height: 1.6;
    font-size: 15px;
    overflow-wrap: break-word;
    word-wrap: break-word;
}

#allNotes {
    width: 100%;
}

.notes-container {
    max-width: 800px;
    margin: 0 auto 30px auto;
    background-color: #ffffff;
    padding: 25px;
    border-radius: 8px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

/* Topic Download Bar */
.topic-action-row {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 12px;
}

.topic-download-btn,
.download-pdf-btn {
    background-color: #1a56db;
    color: #ffffff;
    border: none;
    padding: 8px 14px;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    border-radius: 6px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
    transition: background-color 0.2s ease, transform 0.12s ease;
}

.topic-download-btn:hover,
.download-pdf-btn:hover {
    background-color: #1e429f;
}

.topic-download-btn:active,
.download-pdf-btn:active {
    transform: translateY(1px);
}

.topic-download-btn:disabled,
.download-pdf-btn:disabled {
    opacity: 0.65;
    cursor: not-allowed;
}

/* Topic & Section Headers */
.topic-header,
.section-header {
    background-color: #4a5568;
    color: #ffffff;
    border-radius: 5px;
}

.topic-header {
    padding: 15px;
    margin-top: 10px;
    margin-bottom: 20px;
}

.topic-header h2 {
    margin: 0 0 6px 0;
    font-size: 22px;
    line-height: 1.3;
}

.topic-header h3,
.section-header h3 {
    margin: 0;
    color: #feb2b2;
    font-size: 18px;
    line-height: 1.35;
}

.section-header {
    padding: 10px 15px;
    margin-top: 30px;
    margin-bottom: 15px;
}

/* Headings */
h3 {
    color: #2d3748;
    margin-top: 22px;
    margin-bottom: 10px;
    font-size: 18px;
    line-height: 1.35;
}

h4 {
    color: #2d3748;
    margin-top: 20px;
    margin-bottom: 8px;
    padding-bottom: 4px;
    border-bottom: 1px solid #e2e8f0;
    font-size: 16px;
    line-height: 1.35;
}

.example-box h4,
.question-box h4 {
    margin-top: 0;
    border-bottom: none;
    padding-bottom: 0;
}

/* Text Content & Lists */
p,
ul,
ol {
    margin-top: 0;
    margin-bottom: 12px;
    line-height: 1.6;
    font-size: 15px;
}

ul,
ol {
    padding-left: 22px;
}

li {
    margin-bottom: 6px;
}

li > ul,
li > ol {
    margin-top: 6px;
    margin-bottom: 6px;
}

/* Quotes, Laws & Callout Cards */
.law-quote {
    font-style: italic;
    font-weight: normal;
    color: #5a5a5a;
    background-color: #f8fafc;
    margin: 14px 0;
    padding: 10px 14px;
    border-left: 3px solid #4a5568;
    border-radius: 0 4px 4px 0;
}

blockquote.law-quote {
    quotes: none;
}

.card {
    background-color: #f8fafc;
    border: 1px solid #e2e8f0;
    border-left: 4px solid #4a5568;
    border-radius: 6px;
    padding: 14px 16px;
    margin: 16px 0;
}

.card h2 {
    margin: 0 0 8px 0;
    font-size: 17px;
    color: #2d3748;
}

.step-title {
    font-weight: bold;
    color: #2d3748;
    margin-bottom: 6px;
}

.reason {
    font-size: 14px;
    color: #4a5568;
    margin-top: 6px;
}

/* Images & Figures */
.note-image {
    max-width: 100%;
    width: 450px;
    height: auto;
    display: block;
    margin: 15px auto;
    border: 1px solid #cbd5e0;
    border-radius: 4px;
}

.question-figure {
    margin: 14px 0;
    text-align: center;
}

.question-figure .note-image {
    margin: 0 auto 6px auto;
}

figcaption {
    font-size: 13px;
    color: #4a5568;
    font-style: italic;
}

/* MathJax & Formula Boxes */
.formula-box,
.equation-box {
    background-color: #f8f9fa;
    padding: 10px 15px;
    margin: 12px 0;
    font-size: 15px;
    color: #1a202c;
    overflow-x: auto;
    text-align: center;
    border: 1px solid #e2e8f0;
    border-radius: 4px;
}

.formula-box mjx-container,
.equation-box mjx-container {
    font-size: 100% !important;
    outline: none;
}

/* Worked Examples & Question Boxes */
.example-box,
.question-box {
    background-color: #edf2f7;
    padding: 15px;
    border-left: 4px solid #4a5568;
    margin: 15px 0;
    border-radius: 0 4px 4px 0;
}

.example-box > :last-child,
.question-box > :last-child {
    margin-bottom: 0;
}

/* Data & Matching Tables */
.matching-table {
    width: 100%;
    max-width: 100%;
    border-collapse: collapse;
    margin: 15px 0;
    background-color: #ffffff;
}

.matching-table th,
.matching-table td {
    border: 1px solid #cbd5e0;
    padding: 8px 12px;
    text-align: left;
    vertical-align: top;
}

.matching-table th {
    background-color: #edf2f7;
    color: #2d3748;
    font-weight: bold;
}

.matching-table tbody tr:nth-child(even) {
    background-color: #f8fafc;
}

/* Solution Toggle Buttons & Containers */
.solution-toggle,
.toggle-sol-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 10px;
    padding: 7px 14px;
    background-color: #4a5568;
    color: #ffffff;
    border: 1px solid transparent;
    border-radius: 5px;
    cursor: pointer;
    font-family: inherit;
    font-size: 13px;
    font-weight: bold;
    letter-spacing: 0.2px;
    line-height: 1.2;
    transition: background-color 0.2s ease, transform 0.12s ease, box-shadow 0.2s ease;
}

.solution-toggle:hover,
.toggle-sol-btn:hover {
    background-color: #2d3748;
    box-shadow: 0 2px 4px rgba(26, 32, 44, 0.16);
}

.solution-toggle:active,
.toggle-sol-btn:active {
    transform: translateY(1px);
    box-shadow: none;
}

.solution-toggle:focus-visible,
.toggle-sol-btn:focus-visible {
    outline: 2px solid #4a5568;
    outline-offset: 2px;
}

.solution-toggle::before,
.toggle-sol-btn::before {
    content: "▸";
    font-size: 11px;
    transition: transform 0.2s ease;
}

.solution-toggle[aria-expanded="true"],
.toggle-sol-btn[aria-expanded="true"] {
    background-color: #2d3748;
}

.solution-toggle[aria-expanded="true"]::before,
.toggle-sol-btn[aria-expanded="true"]::before {
    transform: rotate(90deg);
}

.solution-content {
    display: none;
    margin-top: 12px;
    padding: 12px 14px;
    background-color: #ffffff;
    border-left: 3px solid #4a5568;
    border-top: 1px dashed #cbd5e0;
    border-radius: 0 4px 4px 0;
}

.solution-content.show,
.solution-content.is-open {
    display: block;
    animation: solutionReveal 0.22s ease-out;
}

.solution-box {
    margin-top: 12px;
}

@keyframes solutionReveal {
    from {
        opacity: 0;
        transform: translateY(-4px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

/* Footer Credit */
.footer-credit {
    margin-top: 30px;
    padding-top: 12px;
    border-top: 1px solid #cbd5e0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    font-size: 13px;
    font-weight: bold;
    color: #4a5568;
}

/* Responsive Adjustments */
@media (max-width: 600px) {
    body {
        padding: 10px 6px;
    }

    .notes-container {
        padding: 16px;
        border-radius: 6px;
    }

    .matching-table {
        display: block;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
    }
}

/* PDF Export Helper Rules */
.pdf-exporting mjx-assistive-mml {
    display: none !important;
}

.pdf-exporting .solution-content.show,
.pdf-exporting .solution-content.is-open {
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
}

/* Print & PDF Export Styles */
@media print {
    .pdf-action-bar,
    .topic-action-row,
    .topic-download-btn,
    .download-pdf-btn,
    .solution-toggle,
    .toggle-sol-btn {
        display: none !important;
    }

    .solution-content,
    .solution-box {
        display: block !important;
    }

    body {
        background-color: #ffffff !important;
        margin: 0;
        padding: 0;
    }

    .notes-container {
        box-shadow: none !important;
        border: none !important;
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
    }

    .formula-box,
    .equation-box,
    .example-box,
    .question-box,
    .law-quote,
    .card,
    .note-image,
    .question-figure,
    table {
        break-inside: avoid;
        page-break-inside: avoid;
    }

    .notes-container + .notes-container {
        page-break-before: always;
        break-before: page;
    }
}
/* Clean MathJax SVG sizing & PDF export stage */
mjx-container[jax="SVG"] {
    display: inline-block;
    line-height: 0;
    max-width: 100%;
    vertical-align: middle;
}

.formula-box mjx-container[jax="SVG"],
.equation-box mjx-container[jax="SVG"] {
    display: block;
    margin: 0 auto;
}

.pdf-export-stage {
    position: fixed;
    left: -10000px;
    top: 0;
    width: 800px;
    background: #ffffff;
    z-index: -1;
}

.pdf-export-stage .notes-container {
    width: 800px;
    max-width: 800px;
    margin: 0;
    padding: 16px;
    box-shadow: none;
    border: none;
    border-radius: 0;
}

.pdf-export-stage .matching-table {
    display: table;
    width: 100%;
    overflow-x: visible;
}

.pdf-export-stage .solution-content,
.pdf-export-stage .solution-box {
    display: block !important;
    animation: none !important;
    opacity: 1 !important;
    transform: none !important;
}

.pdf-export-stage .formula-box,
.pdf-export-stage .equation-box,
.pdf-export-stage .example-box,
.pdf-export-stage .question-box,
.pdf-export-stage .law-quote,
.pdf-export-stage .card,
.pdf-export-stage .note-image,
.pdf-export-stage .question-figure,
.pdf-export-stage tr {
    break-inside: avoid;
    page-break-inside: avoid;
}
