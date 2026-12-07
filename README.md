<h1 align="center">RESEARCH COUNCIL</h1>

<p align="center">
<strong>A research tool that shows its sources and its disagreements.</strong>
</p>

<p align="center">
<i>Independent researchers gather evidence, a council questions it, and a Chair gives a verdict, with the sources and disagreements left visible.</i>
</p>

<p align="center">
Built at Build with Replit: Pune Edition.<br>
<img src="https://img.shields.io/badge/Built_on-Replit-F26207?logo=replit&logoColor=white" alt="Built on Replit">
<img src="https://img.shields.io/badge/Live_on-Vercel-000000?logo=vercel&logoColor=white" alt="Live on Vercel">
</p>

<p align="center">
  <a href="https://research-council-iota.vercel.app/">
    <img src="https://img.shields.io/badge/Live_Demo-Research_Council-E0A940?style=for-the-badge" alt="Live Demo">
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Express-000000?logo=express" alt="Express">
  <img src="https://img.shields.io/badge/Groq-F55036" alt="Groq">
  <img src="https://img.shields.io/badge/Tavily-Search-black" alt="Tavily">
</p>

---

## Home

<p align="center">
  <img src="screenshot.png" width="100%">
</p>

---

## Why I built this

While researching for a project, I kept landing on sources I'd never heard of and couldn't tell whether they were credible. AI-generated content is spreading across the web, and AI tools now search that same web and repeat what they find. So how do you know whether an answer is worth trusting?

I tried to solve that by changing how the answer is produced. Research Council doesn't hand over one confident answer. Independent researchers gather evidence, a council questions it, and the sources and disagreements stay visible, so you can decide what to believe.

It doesn't prove a source is trustworthy. It makes the sourcing visible so you can check it yourself.

---

## How it works

```text
Question → Director → 3 Researchers (Tavily) → Council → Chair → Verdict
```

1. **Director** splits the question into 3 focused research questions.
2. **Three researchers** (Evidence, Industry / real-world, Skeptic) each search the web with Tavily and summarize what they found, with sources.
3. **Council** judges the evidence from three angles in one call: Evidence Judge, Skeptic Judge, Source Judge. Each returns a verdict (SUPPORT / PARTIAL / REJECT), a confidence score, and a reason.
4. **Chair** weighs everything into a final verdict with confidence, key findings, where the council disagreed, and sources.

One run makes 6 Groq calls and 3 Tavily calls. The Director and researchers use `openai/gpt-oss-20b`. The Council and Chair use `openai/gpt-oss-120b`.

---

## Safeguards

- Questions are limited to 500 characters, with a per-IP rate limit.
- Search results and user input are treated as untrusted data in every prompt.
- If one stage fails, the rest of the run still returns, and the Director falls back to preset questions.
- The Chair can only cite URLs that the researchers actually retrieved.

---

## Limitations

- The Source Judge is a model's opinion. Sources are shown, not verified.
- Confidence scores come from the models and are not independently checked.
- The researchers summarize search results and don't fact-check them.
- It's decision support, not an oracle. Check the sources yourself.
- Runs are not saved, and there are no accounts.

---

## Upcoming updates

- **Claim-to-source tags:** every key finding in the verdict links to the specific sources behind it, checked in code.
- **Source credibility tiers:** classify each source (government or university, major publisher, unknown) and pass that to the Source Judge.
- **Honest failure states:** if a stage fails, show which one failed and why, and never show a made-up verdict or confidence.

---

## Deploy

See [VERCEL.md](VERCEL.md). You need `GROQ_API_KEY` and `TAVILY_API_KEY` as environment variables.