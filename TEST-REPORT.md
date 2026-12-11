# AI Hierarchy — Test Report (UI Revision)

## Changes covered by this revision

- Removed numbered-student labels from visible page titles, breadcrumbs, section headings, homepage cards, and search-result labels.
- Renamed the five topic pages to clean URLs: `ai.html`, `ml.html`, `dl.html`, `comparison.html`, and `genai.html`.
- Replaced the homepage orbit artwork with an animated SVG ecosystem graphic. The motion respects `prefers-reduced-motion`.
- Corrected the neural-network visual layout to read from left to right: `INPUT → HIDDEN → OUTPUT`, while keeping the Arabic page itself RTL.
- Added arrowheads to the neural-network connections and an explicit flow caption.

## Checks completed

- JavaScript syntax validation with Node.js (`node --check js/main.js`) completed without syntax errors.
- All seven HTML documents were parsed using Python's standard-library HTML parser.
- Internal links, stylesheets, scripts, and local asset paths were checked; no missing local targets were found.
- A local Python HTTP server smoke test returned HTTP 200 for the homepage, all five topic pages, the references page, both CSS files, JavaScript, and favicon.
- The five topic page titles and breadcrumbs were checked to confirm that no numbered-student labels remain.
- The neural-network markup was checked to confirm the ordered columns `INPUT`, `HIDDEN`, and `OUTPUT`, with an SVG arrow marker attached to the connections.

## Checks not completed

A headless Chromium screenshot attempt did not complete in this execution environment. Therefore, a full rendered visual and interaction audit has not been confirmed here. Please open the website in Chrome or Edge and use the manual checklist below before final school submission.

Responsive CSS breakpoints and reduced-motion styles are present, but a full visual viewport audit on physical devices has not been completed here.

## Manual browser checklist

- Open each of the seven HTML pages and navigate through the shared header, mobile menu, footer, and previous/next links.
- Switch Dark Mode and Light Mode.
- Open Search and search for AI, ML, DL, GenAI, and hallucination.
- On the AI page, select rule flags and test the rule-based spam classifier.
- On the ML page, move the three sliders and confirm the illustrative score changes.
- On the DL page, confirm the columns visually read Input → Hidden → Output, select neurons, and run the signal animation.
- On the comparison page, submit one optional survey response and confirm that the confirmation says local-only storage.
- On the GenAI page, answer both hallucination verification scenarios.
- On the homepage, answer the three-question knowledge quiz and confirm the animated ecosystem graphic is visible.
- Resize to mobile width and check for unwanted horizontal scrolling; also enable reduced motion to confirm animations are minimized.

## Interpretation and limitations

- The ML score panel uses illustrative fixed weights and a teaching threshold. It is not a trained model and must not be described as one.
- The neural network is an interactive explanatory diagram, not an executable network.
- The rule-based spam filter demonstrates explicit conditional rules only; it is not connected to an email provider.
- The GenAI activity teaches verification behavior. It does not automatically detect hallucinations in arbitrary content.
- The survey and reading progress are stored locally in the visitor's browser. Nothing is submitted to a server.
- WCAG 2.2 AA is the design target; this report does not claim formal accessibility certification.
- The Content Security Policy in the document is a starter policy. Production hosting should also set suitable HTTP security headers and undergo a security review.
