# Photo posts and paid ads

## Start with the action

Identify the viewer, the single promise, what the person is doing and the intended next action. Preserve approved wording, including campaign names, dates, prices, claims and punctuation. Flag discrepancies separately. Keep an organic post free of invented buttons or sales copy. For a paid ad, match the approved button to its intended destination and distinguish artwork from the platform's live CTA.

Choose the composition from the story. These patterns worked for the January walking campaign.

| Story | Photograph or asset | Composition check |
| --- | --- | --- |
| An easy first step | Hands tying a trainer | Keep the laces and fingertips clear of the footer. |
| Shared motivation | Friends walking and talking | Preserve the interaction and every face in both crops. |
| A playful dare | Direct gaze and an amused expression | Give the short payoff the largest type. |
| Personal reset | A quiet back view in a real gym | Put light type in the shadows, away from the head. |
| Product progress | Verified app screen or labelled concept | Keep the metric readable. Distinguish 30 completed days from a 31-day goal. |
| Local humour | Supplied clip with its original timing | Keep the reaction visible and inspect several frames with the overlay. |

Use local context through ordinary details, believable clothing, light and movement. Use BetterHealth Media as a reference for mood and setting. For new people, generate original subjects independently of identifiable reference faces. Compare against the source before approval. If a resemblance is close, recast the person. Preserve identity when specifically editing an approved portrait.

## Compose both sizes

1. Make a clean full-frame photograph. Leave room for the headline and action. Keep the source scene separate from all brand artwork and type.
2. Lay out Feed at 1080 × 1350, with 80–100 px insets. Recompose vertical at 1080 × 1920 with at least 250 px reserved above and below critical content. Check the actual placement UI, especially the Reels controls at right. Use a different crop or companion shot when a taller crop loses the subject.
3. Choose the quietest of four corners for the original logo. Never centre it. A white logo bottom right opposite the CTA frees headline space. On pale areas use the colour mark. Preserve proportions and clear space.
4. Keep image detail visible all the way to the edges. Fade warm cream into the photo under dark headlines or use white over a darkened area. Fade deep green upward from the footer. Avoid hard bands. If too much of the subject disappears, move the copy or change the crop before increasing opacity.
5. Start with Quicksand Bold 64–76 px for the headline, 90–115 px for a short payoff, 38–48 px for support and 37 px for the button. Keep related lines close and leave larger gaps between supporting copy, invitation and CTA. Read aloud to choose line breaks. Trim decorative elements before shrinking text. Keep approved copy intact.
6. For video, composite the same transparent typography over moving footage. Use a softened extension of narrow source footage when needed. Inspect the first frame, reaction, brightest and darkest frames and ending. Check audio, duration and any source limitations.

## Reusable renderer

Use the photo template for short headline-led posts. For longer copy, custom product UI or video, adapt the editable source or use HTML/CSS. Keep the standard education template for explainers.

From the skill directory, copy assets/templates/photo-post.json to a project folder. Place photo.png, the transparent full-colour logo.png and Quicksand-Medium.ttf and Quicksand-Bold.ttf alongside it. Use a Node workspace with @napi-rs/canvas available. Set NODE_PATH to that workspace's node_modules if the skill lives outside it.

    node scripts/render-photo.cjs /absolute/path/brief.json /absolute/path/new-output

Replace the example copy. Each headline line has one pixel size. Omit support, invitation or cta if unnecessary. Invitation accepts up to two lines. Per format, set corner to top-left, top-right, bottom-left or bottom-right. Use top values cream, sky (light open sky) or dark. Focus [0,0] aligns to top left, [1,1] to bottom right. Override photo, focus, supportSize or headline and sizes for each crop. Line breaks may vary while the words remain identical.

The renderer checks bounds and layout collisions before writing feed.png, vertical.png and proof.png. Use a fresh output directory. Inspect the proof at phone size and the full exports at 100%. Check for missing glyphs, cramped lines, poor contrast, obscured faces, odd anatomy, incorrect data and lost context. Recompose and repeat if any check fails. Never treat a passing geometry check as visual approval.

Deliver labelled previews, final exports and reusable source separately. Preserve prior approved versions. Report generated scenes, mockups or resolution limits. Keep private photos, unreleased creative and source footage out of the public skill repository.
