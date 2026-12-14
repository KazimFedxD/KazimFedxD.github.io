// ponytail: this is a 1:1 mirror of portfolio_data/content/about.md, kept
// here as a typed-string module so the CRT engine can `import aboutRaw from
// '@/portfolio_data/content/about.ts'` and get the same text the .md file
// has, with no Turbopack/webpack raw-loader rules or new deps. Keep both in
// sync - the .md is the human-edited source, this .ts is the build-time
// import target. Updating one means updating the other.
export default `I'm a **Software Engineering** student at **Bahria University Karachi Campus**, specializing in backend engineering and full-stack development. Currently in Semester 1 of the BSe program (Aug 2026 - June 2030), I combine academic coursework with hands-on experience shipping production systems.

My journey in tech is driven by curiosity and a desire to create solutions that make a difference. From winning **2nd place at NASA Space Apps Challenge 2025** with Skyntel, to **Best Use of AI at AI Preneur '26** with TeachBack, to shipping **VoiceMatter** (a Linux voice-dictation daemon) — I thrive on challenges that push me to learn and grow.

As a **self-taught developer** running in parallel with formal education, I've built a strong foundation in modern web, AI, and systems technologies, with a particular focus on Python, Django, and building scalable systems.

## What I Do

- **Backend Development** — Building robust and scalable server-side applications
- **AI & Voice Systems** — STT/LLM/TTS pipelines, voice-first UX, real-time WebSocket dialogue
- **Linux & Systems** — Wayland, PipeWire, PySide6, low-level desktop tooling
- **Automation** — Creating efficient workflows and automated solutions
- **Hardware-Software Integration** — Bridging physical and digital worlds

## Core Values

- **Problem Solver** — Analytical approach to complex challenges
- **Passionate Learner** — Constantly expanding my skillset
- **Professional** — Committed to quality and best practices
- **Team Player** — Collaborative and communicative

## My Journey

- **2026** — Started BSe Software Engineering at Bahria University Karachi Campus; won Best Use of AI at AI Preneur '26 with TeachBack; shipped VoiceMatter v0.1.0 (Linux voice-dictation daemon)
- **2025** — NASA Space Apps Challenge Karachi — 2nd Place (Skyntel)
- **2024** — Started KayzBlog Management
- **2023** — Began Self-Taught Developer Journey

## GitHub Activity

- **1,500+** total contributions across open-source and personal repositories (\`KazimFedxD\`)
- **50+** public repositories spanning Python, Django, TypeScript, C/C++, and Linux tooling
- **10+** languages with an active contribution streak
`;
