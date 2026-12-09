# BetterHealth Content System

This repository includes a portable social-content system under [`.agents/`](.agents/README.md).

For any BetterHealth social content task:

1. Read `.agents/content-pipeline/PLAYBOOK.md`.
2. Use `.agents/copywriting-council/README.md` for the book-lens review process. The listed Workspace Agent IDs are OpenAI-specific; use the named lenses and prompts instead.
3. Draft from the templates in `.agents/content-pipeline/templates/` and save durable content kits in `.agents/social-content/`.
4. For image work, follow `.agents/skills/bh-social-visual-system/SKILL.md` and its references. Generate imagery without text, then compose and inspect the final asset.

Every ad, marketing piece and social post follows `.agents/content-pipeline/marketing-copy-rules.md`: optimize the hook, give every title a named hook type, build curiosity, make it worth sharing and saving, and write for an audience of one.

For non-marketing health content (education, app copy), keep claims supportable and use the copy guardrails in `.agents/skills/bh-social-visual-system/references/copy-rules.md`. Marketing, ads and social posts are not bound by those guardrails; they follow Ghana law and Meta's Advertising Standards.
