import { type FormEvent, type KeyboardEvent, useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clipboard,
  ExternalLink,
  FileSearch,
  Loader2,
  RotateCcw,
  Search,
  ShieldAlert,
} from "lucide-react";

type Verdict = "SUPPORT" | "PARTIAL" | "REJECT" | "ERROR";

type Source = {
  title: string;
  url: string;
  snippet: string;
};

type Finding = {
  role: string;
  question: string;
  finding: string;
  sources: Source[];
  status: string;
  error: string | null;
};

type Judge = {
  name: string;
  verdict: Verdict;
  confidence: number;
  reason: string;
  status: string;
  error: string | null;
};

type Chair = {
  verdict: Verdict;
  confidence: number;
  conclusion: string;
  keyFindings: string[];
  disagreement: string;
  sources: Source[];
  status: string;
  error: string | null;
};

type ResearchResponse = {
  question: string;
  plan: string[];
  findings: Finding[];
  judges: Judge[];
  chair: Chair;
};

const stages = [
  { id: "director", label: "Director", pending: "Framing question", complete: "Plan set" },
  { id: "researchers", label: "Researchers", pending: "Gathering evidence", complete: "Reports returned" },
  { id: "council", label: "Council", pending: "Independent review", complete: "Judges returned" },
  { id: "chair", label: "Chair", pending: "Weighing evidence", complete: "Conclusion issued" },
];

function isFindingFailed(finding: Finding) {
  return finding.status.toLowerCase().includes("error") || Boolean(finding.error);
}

function isJudgeFailed(judge: Judge) {
  return judge.verdict === "ERROR" || Boolean(judge.error) || judge.status.toLowerCase().includes("error");
}

function verdictTone(verdict: Verdict) {
  if (verdict === "SUPPORT") return "support";
  if (verdict === "REJECT") return "reject";
  if (verdict === "ERROR") return "reject";
  return "partial";
}

function allSources(result: ResearchResponse) {
  const sources = [
    ...result.findings.flatMap((finding) => finding.sources ?? []),
    ...(result.chair?.sources ?? []),
  ];
  return sources.filter((source, index, list) => list.findIndex((item) => item.url === source.url) === index);
}

function App() {
  const [question, setQuestion] = useState("");
  const [submittedQuestion, setSubmittedQuestion] = useState("");
  const [result, setResult] = useState<ResearchResponse | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState("");
  const [activeStage, setActiveStage] = useState("director");
  const [expandedFinding, setExpandedFinding] = useState<number | null>(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isRunning) return;
    const stageTimers = [
      window.setTimeout(() => setActiveStage("researchers"), 2200),
      window.setTimeout(() => setActiveStage("council"), 15500),
      window.setTimeout(() => setActiveStage("chair"), 27500),
    ];
    return () => stageTimers.forEach((timer) => window.clearTimeout(timer));
  }, [isRunning]);

  const isWorking = isRunning;
  const hasResponse = Boolean(result);

  async function runResearch() {
    const trimmedQuestion = question.trim();
    if (trimmedQuestion.length < 3 || isWorking) return;

    setError("");
    setResult(null);
    setSubmittedQuestion(trimmedQuestion);
    setExpandedFinding(0);
    setCopied(false);
    setIsRunning(true);
    setActiveStage("director");

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmedQuestion }),
      });
      const payload = (await response.json()) as ResearchResponse | { error?: string };
      if (!response.ok) {
        throw new Error("error" in payload && payload.error ? payload.error : "The research run could not be completed.");
      }
      setResult(payload as ResearchResponse);
      setActiveStage("chair");
    } catch (runError) {
      setError(runError instanceof Error ? runError.message : "The research run failed. Try again.");
    } finally {
      setIsRunning(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runResearch();
  }

  function handleQuestionKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      void runResearch();
    }
  }

  function resetResearch() {
    setResult(null);
    setError("");
    setSubmittedQuestion("");
    setQuestion("");
    setActiveStage("director");
    setExpandedFinding(0);
    setCopied(false);
  }

  async function copyConclusion() {
    if (!result?.chair?.conclusion) return;
    await navigator.clipboard?.writeText(result.chair.conclusion);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="app-frame">
      <header className="site-header">
        <div className="site-header-inner page-width">
          <button className="brand-button" onClick={resetResearch} aria-label="Start a new research question">
            <span className="brand-icon"><FileSearch size={16} strokeWidth={1.8} /></span>
            <span>
              <span className="brand-name">RESEARCH COUNCIL</span>
              <span className="brand-subtitle">Sourced intelligence desk</span>
            </span>
          </button>
          <div className="system-status">
            <span className="system-ready"><span /> System ready</span>
            <span className="record-id">RC / 01</span>
          </div>
        </div>
      </header>

      <main className="page-width main-content">
        <section className={`hero-section ${hasResponse || isWorking ? "hero-compact" : ""}`}>
          <div className="hero-intro animate-rise">
            <div className="eyebrow"><span /> One question. A considered answer.</div>
            <h1>Ask the desk,<br /><span>not the void.</span></h1>
            {!hasResponse && !isWorking ? (
              <p className="hero-copy">A focused research council that separates discovery from judgment. Get a fast answer with the evidence and disagreement left in.</p>
            ) : null}
          </div>

          <form onSubmit={handleSubmit} className="research-form animate-rise delay-1">
            <div className="question-box">
              <textarea
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={handleQuestionKeyDown}
                placeholder="What do you need to know?"
                rows={hasResponse || isWorking ? 2 : 3}
                maxLength={500}
                disabled={isWorking}
              />
              <div className="character-count">{question.length}/500</div>
              <button className="run-button" type="submit" disabled={question.trim().length < 3 || isWorking}>
                {isWorking ? <><Loader2 size={14} className="spin" /> Researching</> : <><Search size={14} /> Run research</>}
              </button>
            </div>
            {error ? (
              <div className="error-banner">
                <span><ShieldAlert size={14} /> {error}</span>
                <button type="submit">Retry</button>
              </div>
            ) : null}
          </form>
        </section>

        {(isWorking || result) ? <Pipeline result={result} isWorking={isWorking} activeStage={activeStage} /> : null}
        {isWorking ? <LoadingWorkspace question={submittedQuestion} /> : null}
        {result && !isWorking ? (
          <ResearchWorkspace
            result={result}
            expandedFinding={expandedFinding}
            setExpandedFinding={setExpandedFinding}
            onCopy={copyConclusion}
            onReset={resetResearch}
            copied={copied}
          />
        ) : null}
        {!isWorking && !result && !error ? <EmptyDesk /> : null}
      </main>

      <footer className="page-width site-footer">
        <span>Research Council / Quiet by design</span>
        <span className="footer-note">Answers are only as good as their sources.</span>
      </footer>
    </div>
  );
}

function Pipeline({ result, isWorking, activeStage }: { result: ResearchResponse | null; isWorking: boolean; activeStage: string }) {
  const completion = [
    Boolean(result?.plan?.length),
    Boolean(result?.findings?.length),
    Boolean(result?.judges?.length),
    Boolean(result?.chair?.conclusion),
  ];

  return (
    <section className="pipeline-section animate-rise">
      <div className="pipeline-row">
        {stages.map((stage, index) => {
          const done = completion[index];
          const active = isWorking && stage.id === activeStage;
          const meta = done ? stage.complete : active ? stage.pending : "Queued";
          return (
            <div className="pipeline-stage" key={stage.id}>
              <div className={`stage-marker ${done ? "done" : ""} ${active ? "active" : ""}`}>
                {done ? <Check size={13} /> : `0${index + 1}`}
              </div>
              <div className="stage-copy">
                <div>{stage.label}</div>
                <span>{meta}</span>
              </div>
              {index < stages.length - 1 ? <div className="stage-connector" /> : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function EmptyDesk() {
  return (
    <section className="empty-desk animate-rise delay-2">
      <div>
        <div className="section-label muted">How it works</div>
        <p className="empty-lead">The Director turns your question into a research plan. Researchers find the signal. Three independent judges test it. The Chair writes the call.</p>
      </div>
      <div className="empty-aside">
        <div className="section-label accent">Good questions are specific</div>
        <p>Ask about a decision, a claim, a trade-off, or a change over time. The desk works best when there is something real to resolve.</p>
      </div>
    </section>
  );
}

function LoadingWorkspace({ question }: { question: string }) {
  return (
    <section className="loading-workspace animate-rise">
      <div className="loading-column">
        <div className="loading-card">
          <div className="skeleton short" />
          <div className="skeleton medium" />
          <div className="skeleton wide" />
          <div className="skeleton two-thirds" />
        </div>
        <div className="loading-card">
          <div className="loading-question">{question}</div>
          <div className="skeleton short" />
          <div className="loading-skeleton-grid"><div className="skeleton block" /><div className="skeleton block" /><div className="skeleton block" /></div>
        </div>
      </div>
      <div className="loading-card loading-verdict">
        <div className="skeleton short" />
        <div className="skeleton verdict-line" />
        <div className="skeleton wide" />
        <div className="skeleton wide" />
        <div className="skeleton medium" />
      </div>
    </section>
  );
}

function SectionLabel({ label, count }: { label: string; count?: string }) {
  return (
    <div className="section-label-row">
      <h2 className="section-label accent">{label}</h2>
      {count ? <span className="section-count">{count}</span> : null}
    </div>
  );
}

function ResearchWorkspace({
  result,
  expandedFinding,
  setExpandedFinding,
  onCopy,
  onReset,
  copied,
}: {
  result: ResearchResponse;
  expandedFinding: number | null;
  setExpandedFinding: (index: number | null) => void;
  onCopy: () => void;
  onReset: () => void;
  copied: boolean;
}) {
  const sources = useMemo(() => allSources(result), [result]);

  return (
    <section className="research-workspace animate-rise">
      <div className="workspace-left">
        <section>
          <SectionLabel label="Director's brief" count={`${result.plan.length} steps`} />
          <div className="brief-card">
            <p className="brief-question">{result.question}</p>
            <ol className="plan-list">
              {result.plan.map((step, index) => (
                <li key={`${step}-${index}`}><span>0{index + 1}</span><span>{step}</span></li>
              ))}
            </ol>
          </div>
        </section>

        <section>
          <SectionLabel label="Research findings" count={`${result.findings.length} reports`} />
          <div className="finding-list">
            {result.findings.length > 0 ? result.findings.map((finding, index) => (
              <FindingRow
                key={`${finding.role}-${index}`}
                finding={finding}
                index={index}
                expanded={expandedFinding === index}
                onToggle={() => setExpandedFinding(expandedFinding === index ? null : index)}
              />
            )) : <div className="empty-state">No researcher report was returned for this run.</div>}
          </div>
        </section>

        <section>
          <SectionLabel label="Evidence ledger" count={`${sources.length} sources`} />
          <Sources sources={sources} />
        </section>
      </div>

      <aside className="workspace-right">
        <section>
          <SectionLabel label="Council verdicts" count="3 independent judges" />
          <div className="judge-list">
            {result.judges.length > 0 ? result.judges.map((judge, index) => <JudgeCard judge={judge} key={`${judge.name}-${index}`} index={index} />) : <div className="empty-state">No independent verdicts were returned.</div>}
          </div>
        </section>

        <section>
          <SectionLabel label="Chair's conclusion" />
          <ChairCard chair={result.chair} onCopy={onCopy} copied={copied} />
        </section>

        <button className="new-question-button" onClick={onReset}><RotateCcw size={13} /> Ask another question</button>
      </aside>
    </section>
  );
}

function FindingRow({ finding, index, expanded, onToggle }: { finding: Finding; index: number; expanded: boolean; onToggle: () => void }) {
  const failed = isFindingFailed(finding);
  return (
    <article className={`finding-row ${failed ? "failed" : ""}`}>
      <button className="finding-toggle" onClick={onToggle} aria-expanded={expanded}>
        <span className="finding-heading">
          <span className={`finding-dot ${failed ? "failed" : ""}`} />
          <span>
            <span className="finding-role">{finding.role}</span>
            <span className="finding-question">{finding.question}</span>
          </span>
        </span>
        <ChevronDown size={16} className={`finding-chevron ${expanded ? "expanded" : ""}`} />
      </button>
      {expanded ? (
        <div className="finding-detail">
          <p>{failed ? finding.error ?? "This researcher returned no finding." : finding.finding}</p>
          {finding.sources?.length > 0 ? (
            <div className="source-chip-list">
              {finding.sources.map((source, sourceIndex) => <SourceChip key={`${source.url}-${sourceIndex}`} source={source} />)}
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}

function JudgeCard({ judge, index }: { judge: Judge; index: number }) {
  const failed = isJudgeFailed(judge);
  const tone = failed ? "reject" : verdictTone(judge.verdict);
  return (
    <article className="judge-card">
      <div className="judge-heading">
        <div>
          <div className="judge-index">Judge 0{index + 1}</div>
          <h3>{judge.name}</h3>
        </div>
        <span className={`judge-verdict ${tone}`}>{failed ? "ERROR" : judge.verdict}</span>
      </div>
      {failed ? (
        <p className="judge-error">{judge.error ?? "Judge unavailable for this run."}</p>
      ) : (
        <>
          <div className="confidence-heading"><span>Confidence</span><strong>{judge.confidence}<small>%</small></strong></div>
          <div className="confidence-track"><span style={{ width: `${Math.min(100, Math.max(0, judge.confidence))}%` }} /></div>
          <p className="judge-reason">{judge.reason}</p>
        </>
      )}
    </article>
  );
}

function ChairCard({ chair, onCopy, copied }: { chair: Chair; onCopy: () => void; copied: boolean }) {
  const failed = Boolean(chair.error) || chair.status.toLowerCase().includes("error");
  return (
    <article className={`chair-card ${failed ? "failed" : ""}`}>
      <div className="chair-corner" />
      <div className="chair-heading">
        <div>
          <div className="chair-label">Final call</div>
          <div className={`chair-verdict ${failed ? "failed" : ""}`}>{failed ? "Unavailable" : chair.verdict}</div>
        </div>
        <div className="chair-confidence"><span>Confidence</span><strong>{chair.confidence}<small>%</small></strong></div>
      </div>
      <div className="chair-divider" />
      <p className="chair-conclusion">{failed ? chair.error ?? "The Chair could not issue a conclusion." : chair.conclusion}</p>
      {!failed && chair.keyFindings?.length > 0 ? (
        <div className="key-findings">
          <div className="sub-label">Key findings</div>
          <ul>{chair.keyFindings.map((finding) => <li key={finding}><Check size={13} />{finding}</li>)}</ul>
        </div>
      ) : null}
      {chair.disagreement ? (
        <div className="disagreement">
          <span>Where the council split</span>
          {chair.disagreement}
        </div>
      ) : null}
      <button className="copy-button" onClick={onCopy}>{copied ? <Check size={13} /> : <Clipboard size={13} />}{copied ? "Copied" : "Copy conclusion"}</button>
    </article>
  );
}

function SourceChip({ source }: { source: Source }) {
  return <a className="source-chip" href={source.url} target="_blank" rel="noreferrer"><ExternalLink size={12} /><span className="source-chip-text">{source.title}</span></a>;
}

function Sources({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return <div className="empty-state ledger-empty">No source links were attached to this run.</div>;
  return (
    <div className="sources-list">
      {sources.map((source, index) => (
        <a className="source-row" href={source.url} target="_blank" rel="noreferrer" key={`${source.url}-${index}`}>
          <span className="source-number">[{String(index + 1).padStart(2, "0")}]</span>
          <span className="source-copy">
            <span className="source-title"><span className="source-title-text">{source.title}</span><ArrowUpRight size={13} /></span>
            <span className="source-snippet">{source.snippet}</span>
            <span className="source-url">{source.url}</span>
          </span>
        </a>
      ))}
    </div>
  );
}

export default App;