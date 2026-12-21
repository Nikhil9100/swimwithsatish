# Swim with Satish

## Direction
A poolside training guide for families in Sigra. A single action image establishes the sport. A separate labelled portrait identifies the coach. Preserve the navy and lime identity and keep registration, proof review and weekly messaging quiet enough to read outdoors.

## Layout and journeys
- Home: navigation → photo and class finder link → coach identity → location / timings / online price → class choice → registration or placement → coach, stories, directions and questions.
- At 390 px, place the photo above the copy and stack practical links. At 1440 px, keep text left of the swimmer and use three horizontal links. The 740 px breakpoint changes composition. At 1000 px navigation folds. The 1100 px rule compacts practical links. At 375 px allow full-width action buttons.
- Registration: swimmer → contact → training → consent → submission → conditional checkout. A guardian completes registration for a minor. Online students have a fixed batch.
- Coach: sign in → filter → action → confirm. Preserve the user's selected day and group. Distinguish a payment claim from an approved credit and a message draft from a sent update.

## Components
Use assets/site.css as the source of visual values and assets/academy.css for task-specific variants. These are regular HTML components, with no runtime framework.
- .wrap contains content. .row aligns a heading and action. .split pairs related content. .actions wraps primary .btn and secondary .clear or .link. Use links for navigation and native buttons for actions.
- .hero uses a decorative responsive image. .coach-link uses a 44 px portrait. .facts presents navigable details. .lane and .questions use native details/summary disclosure.
- .academy .box contains a task. .grid uses two fields per row where space permits. .wide spans the grid. .field-title groups fields. .record contains the student, state and controls. .tabs uses aria-pressed. Use native dialog with a visible close action.
- Interaction: visible keyboard outline, hover only as enhancement, selected tabs in navy/lime, native disabled controls while saving. Use status for pending and success, alert for errors. Keep form data on failure. Empty results identify the missing match. Confirmation is required for financial decisions.
- Type: Anton for the main title, DM Sans for body, labels and field headings. Body 17 px, labels 15–16 px. Use 4 px spacing increments, 16 px group gaps, 10 px input corners and 16 px surface corners. Use the ink, paper, light, line, action and muted variables. White on navy for media, navy on white or mist for work. Lime is an emphasis surface with navy text.
- Motion: 180 ms for focused feedback. Respect reduced motion. Use outlined SVG icons with text labels. Preserve image proportions and use appropriately sized WebP derivatives.
