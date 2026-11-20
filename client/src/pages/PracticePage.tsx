import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState, PageHeading, Panel } from "@/components/PortalParts";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Check, CircleCheck, CircleX, Clock3, RotateCcw, Target } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const categories = ["All topics", "Quantitative Aptitude", "Logical Reasoning", "Verbal Ability", "Technical Quiz"];

type PracticeMode = "topics" | "companies";

export default function PracticePage() {
  const [mode, setMode] = useState<PracticeMode>("topics");
  const [category, setCategory] = useState("All topics");
  const [company, setCompany] = useState("All companies");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<{ isCorrect: boolean; correctIndex: number; explanation: string } | null>(null);
  const companies = trpc.portal.practice.companies.useQuery();
  const input = mode === "companies"
    ? { category: "Company Practice", ...(company === "All companies" ? {} : { company }) }
    : category === "All topics" ? undefined : { category };
  const questions = trpc.portal.practice.list.useQuery(input);
  const history = trpc.portal.practice.history.useQuery();
  const utils = trpc.useUtils();
  const submit = trpc.portal.practice.submit.useMutation({ onSuccess: async (data) => { setResult(data); await Promise.all([history.refetch(), utils.portal.overview.invalidate(), utils.portal.analytics.invalidate()]); }, onError: (error) => toast.error(error.message) });
  const question = questions.data?.[index];
  const next = () => { setIndex((value) => (questions.data?.length ? (value + 1) % questions.data.length : 0)); setSelected(null); setResult(null); };
  const selectMode = (value: PracticeMode) => { setMode(value); setIndex(0); setSelected(null); setResult(null); setCompany("All companies"); setCategory("All topics"); };
  const changeFilter = (value: string) => { setIndex(0); setSelected(null); setResult(null); mode === "companies" ? setCompany(value) : setCategory(value); };

  return <div className="page-stack">
    <PageHeading eyebrow={mode === "companies" ? "COMPANY PRACTICE SETS" : "PRACTICE SETS"} title={<>A little sharper, <em>each day.</em></>} description="Choose a general topic or work through original company-style questions. Submit an answer to see the explanation and save your attempt." action={<div className="count-chip"><Target size={14} /> {questions.data?.length ?? "—"} QUESTIONS</div>} />

    <div className="practice-mode-row" role="group" aria-label="Practice set type">
      <button className={`practice-mode-button ${mode === "topics" ? "active" : ""}`} aria-pressed={mode === "topics"} onClick={() => selectMode("topics")}>Topic practice</button>
      <button className={`practice-mode-button ${mode === "companies" ? "active" : ""}`} aria-pressed={mode === "companies"} onClick={() => selectMode("companies")}>Company practice sets</button>
    </div>
    {mode === "topics" ? <div className="practice-category-row">{categories.map((item) => <button key={item} className={`category-pill ${category === item ? "active" : ""}`} aria-pressed={category === item} onClick={() => changeFilter(item)}>{item}</button>)}</div>
      : <><div className="practice-category-row"><button className={`category-pill ${company === "All companies" ? "active" : ""}`} aria-pressed={company === "All companies"} onClick={() => changeFilter("All companies")}>All companies</button>{companies.data?.map((item) => <button key={item} className={`category-pill ${company === item ? "active" : ""}`} aria-pressed={company === item} onClick={() => changeFilter(item)}>{item}</button>)}</div><p className="practice-editorial-note">These are original editorial examples based on common placement patterns, not official or current employer exam questions.</p></>}

    {mode === "companies" && companies.error ? <ErrorState message="Company practice sets could not be loaded." onRetry={() => companies.refetch()} />
      : questions.isLoading ? <LoadingState label="Loading questions" />
        : questions.error ? <ErrorState message="Practice questions could not be loaded." onRetry={() => questions.refetch()} />
          : !question ? <EmptyState icon={Target} title="No questions in this set yet" detail="Choose another topic or company. More reviewed practice content can be added without inventing student activity." />
            : <div className="practice-layout">
              <section className="question-card"><div className="question-meta">{question.company && <span className="company-question-chip">{question.company} · representative set</span>}<span>{question.category}</span><span>{question.topic}</span><span className={`difficulty-badge difficulty-${question.difficulty.toLowerCase()}`}>{question.difficulty}</span><span className="question-count">{index + 1} / {questions.data!.length}</span></div><h2>{question.prompt}</h2><div className="answer-options">{question.choices.map((choice, choiceIndex) => <button key={choiceIndex} disabled={Boolean(result)} className={`answer-option ${selected === choiceIndex ? "selected" : ""} ${result?.correctIndex === choiceIndex ? "correct" : ""} ${result && selected === choiceIndex && !result.isCorrect ? "incorrect" : ""}`} onClick={() => setSelected(choiceIndex)}><span className="answer-letter">{String.fromCharCode(65 + choiceIndex)}</span><span>{choice}</span>{result?.correctIndex === choiceIndex && <CircleCheck size={17} />}{result && selected === choiceIndex && !result.isCorrect && <CircleX size={17} />}</button>)}</div>
                {result && <div className={`answer-explanation ${result.isCorrect ? "right" : "wrong"}`}><strong>{result.isCorrect ? "That’s right." : "Not quite—here’s why."}</strong><p>{result.explanation}</p></div>}
                <div className="question-actions"><span><Clock3 size={14} /> Untimed practice · saved to your account</span>{result ? <Button className="button-primary" onClick={next}>Next question <ArrowRight size={15} /></Button> : <Button className="button-primary" disabled={selected === null || submit.isPending} onClick={() => selected !== null && submit.mutate({ questionId: question.id, selectedIndex: selected })}>{submit.isPending ? "Checking…" : "Submit answer"}<ArrowRight size={15} /></Button>}</div>
              </section>
              <aside className="practice-aside"><Panel title="Your practice, so far"><p className="practice-aside-copy">Each submitted response counts as an attempt. Accuracy uses only answers you have submitted.</p><div className="practice-stat-row"><span>Questions attempted</span><strong>{history.data?.length ?? 0}</strong></div><div className="practice-stat-row"><span>Correct answers</span><strong>{history.data?.filter((item) => item.attempt.isCorrect).length ?? 0}</strong></div>{history.data?.length ? <div className="practice-stat-row"><span>Accuracy</span><strong>{Math.round(history.data.filter((item) => item.attempt.isCorrect).length / history.data.length * 100)}%</strong></div> : <div className="practice-history-empty">No saved attempts yet.</div>}</Panel><div className="practice-hint"><span>HOW IT WORKS</span><p>Choose an option, submit to reveal the explanation, then move to the next question. The answer key is checked on the server.</p></div></aside>
            </div>}

    <Panel title="Recent attempts" aside={<span className="panel-meta">YOUR ACCOUNT HISTORY</span>}>
      {history.isLoading ? <LoadingState label="Loading history" /> : history.error ? <ErrorState message="Your practice history could not be loaded." onRetry={() => history.refetch()} /> : !history.data?.length ? <div className="compact-empty"><Target size={17} /><span>Submit a practice answer to start your history. Editorial questions are not counted as your activity.</span></div> : <div className="attempt-history">{history.data.slice(0, 8).map((item) => <div className="attempt-row" key={item.attempt.id}><span className={`attempt-icon ${item.attempt.isCorrect ? "pass" : "fail"}`}>{item.attempt.isCorrect ? <Check size={14} /> : <CircleX size={14} />}</span><span><strong>{item.question.topic}</strong><small>{item.question.company ? `${item.question.company} · ` : ""}{item.question.category} · {new Date(item.attempt.createdAt).toLocaleString()}</small></span><b>{item.attempt.isCorrect ? "Correct" : "Review"}</b></div>)}</div>}
    </Panel>
  </div>;
}
