# Research Council

A multi-agent research app that shows where each answer comes from, who questioned it, and where the agents disagreed.

**Live demo:** [YOUR-VERCEL-URL](https://research-council-iota.vercel.app/)

![Research Council screenshot](screenshot.png)

## Why I built this

While researching for a project, I kept landing on sources I'd never heard of and couldn't tell whether they were credible. AI-generated content is spreading across the web, and AI tools now search that same web and repeat what they find. So how do you know whether an answer is worth trusting?

I tried to solve that by changing how the answer is produced. Research Council doesn't hand over one confident answer. Independent researchers gather evidence, a council questions it, and the sources and disagreements stay visible, so you can decide what to believe.

It doesn't prove a source is trustworthy. It makes the sourcing visible so you can check it yourself.

## How it works

1. **Director** splits your question into 3 focused research questions.
2. **Three researchers** (Evidence, Industry / real-world, Skeptic) each search the web with Tavily and summarize what they found, with sources.
3. **Council** judges the evidence from three angles in one call: Evidence Judge, Skeptic Judge, Source Judge. Each returns a verdict (SUPPORT / PARTIAL / REJECT), a confidence score, and a reason.
4. **Chair** weighs everything into a final verdict with confidence, key findings, where the council disagreed, and sources.

One run makes 6 Groq calls and 3 Tavily calls. The Director and researchers use `openai/gpt-oss-20b`. The Council and Chair use `openai/gpt-oss-120b`.

## Built with

React, TypeScript, Vite, Tailwind CSS, Express 5, Groq API, Tavily API, deployed on Vercel.

## Safeguards

- Questions are limited to 500 characters, with a per-IP rate limit.
- Search results and user input are treated as untrusted data in every prompt.
- If one stage fails, the rest of the run still returns, and the Director falls back to preset questions.
- The Chair can only cite URLs that the researchers actually retrieved.

## Limitations

- The Source Judge is a model's opinion. Sources are shown, not verified.
- Confidence scores come from the models and are not independently checked.
- The researchers summarize search results and don't fact-check them.
- It's decision support, not an oracle. Check the sources yourself.
- Runs are not saved, and there are no accounts.

## Upcoming updates

- **Claim-to-source tags:** every key finding in the verdict links to the specific sources behind it, checked in code.
- **Source credibility tiers:** classify each source (government or university, major publisher, unknown) and pass that to the Source Judge, instead of relying on the model's guess alone.
- **Honest failure states:** if a stage fails, show which one failed and why, and never show a made-up verdict or confidence.

## Deploy

See [VERCEL.md](VERCEL.md). You need `GROQ_API_KEY` and `TAVILY_API_KEY` as environment variables.

Built solo in about 3 hours at Build with Replit: Pune Edition.