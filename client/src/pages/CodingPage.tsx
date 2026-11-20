import { PageHeading } from "@/components/PortalParts";
import { ArrowUpRight, Braces, Code2, Database, ExternalLink, Hash, Layers, Search, SortAsc, Text, Workflow } from "lucide-react";
import { useState } from "react";

const languages = ["Python", "Java", "C++", "C", "JavaScript", "SQL"] as const;
type Language = (typeof languages)[number];

type PracticeTopic = {
  title: string;
  description: string;
  icon: typeof Code2;
  leetCodeUrl: string;
  codeChefUrl: string;
  supportedFor: Language[];
};

const allLanguages = [...languages];
const algorithmLanguages = ["Python", "Java", "C++", "C", "JavaScript"] as Language[];
const topics: PracticeTopic[] = [
  { title: "Arrays & two pointers", description: "Traversal, subarrays, prefix sums and two-pointer reasoning.", icon: Layers, leetCodeUrl: "https://leetcode.com/tag/array/", codeChefUrl: "https://www.codechef.com/practice/arrays-new", supportedFor: algorithmLanguages },
  { title: "Strings", description: "Scanning, frequency counts, transformation and comparison patterns.", icon: Text, leetCodeUrl: "https://leetcode.com/tag/string/", codeChefUrl: "https://www.codechef.com/practice/strings-new", supportedFor: algorithmLanguages },
  { title: "Hash maps & sets", description: "Lookups, counting and trading memory for faster search.", icon: Hash, leetCodeUrl: "https://leetcode.com/tag/hash-table/", codeChefUrl: "https://www.codechef.com/practice", supportedFor: algorithmLanguages },
  { title: "Sorting & searching", description: "Ordering, binary search and choosing a useful invariant.", icon: SortAsc, leetCodeUrl: "https://leetcode.com/tag/binary-search/", codeChefUrl: "https://www.codechef.com/practice/sorting-new", supportedFor: algorithmLanguages },
  { title: "Stacks, queues & linked lists", description: "Work through linear structures and the operations they support.", icon: Workflow, leetCodeUrl: "https://leetcode.com/tag/linked-list/", codeChefUrl: "https://www.codechef.com/practice/stacks-and-queues-new", supportedFor: algorithmLanguages },
  { title: "Dynamic programming", description: "Recognize overlapping subproblems and build solutions from smaller states.", icon: Braces, leetCodeUrl: "https://leetcode.com/tag/dynamic-programming/", codeChefUrl: "https://www.codechef.com/practice", supportedFor: algorithmLanguages },
  { title: "SQL & relational data", description: "Practice filters, joins, grouping and query reasoning.", icon: Database, leetCodeUrl: "https://leetcode.com/tag/database/", codeChefUrl: "https://www.codechef.com/practice", supportedFor: ["SQL"] },
];

const languageGuides: Record<Language, { focus: string; starter: string }> = {
  Python: { focus: "Lists, dictionaries, sets, clean functions and careful handling of empty inputs.", starter: "Count each distinct value in a list, then return the value with the highest frequency." },
  Java: { focus: "Arrays, strings, HashMap/HashSet, method contracts and object-oriented fundamentals.", starter: "Use a HashMap to count occurrences while scanning an integer array once." },
  "C++": { focus: "Vectors, strings, unordered_map, references and the standard algorithm library.", starter: "Use a vector and unordered_map to find a pair matching a target sum." },
  C: { focus: "Arrays, character buffers, loops, structs and explicit boundary checks.", starter: "Write a function that finds the first matching value in an integer array." },
  JavaScript: { focus: "Arrays, objects, Map/Set, functions and predictable input/output handling.", starter: "Build a Map of character counts and determine whether a string has all unique characters." },
  SQL: { focus: "SELECT, filters, joins, GROUP BY, HAVING and careful treatment of NULL values.", starter: "Join two related tables and return one grouped count per parent record." },
};

export default function CodingPage() {
  const [language, setLanguage] = useState<Language>("Python");
  const visibleTopics = topics.filter((topic) => topic.supportedFor.includes(language));
  const guide = languageGuides[language];

  return <div className="page-stack">
    <PageHeading eyebrow="CODING PRACTICE" title={<>Choose a language. <em>Build the habit.</em></>} description="Pick the language you use, review a practical starter task, then continue on a coding platform that can run your submissions." action={<span className="count-chip"><Code2 size={14} /> {languages.length} LANGUAGES</span>} />

    <section className="coding-language-panel">
      <div><span className="panel-meta">YOUR PRACTICE LANGUAGE</span><p>Use this language when you open a problem on LeetCode or CodeChef.</p></div>
      <div className="coding-language-list" role="group" aria-label="Choose coding language">{languages.map((item) => <button key={item} className={`coding-language-pill ${language === item ? "active" : ""}`} aria-pressed={language === item} onClick={() => setLanguage(item)}>{item}</button>)}</div>
    </section>

    <section className="coding-focus-card">
      <span className="coding-focus-icon"><Braces size={20} /></span>
      <div className="coding-focus-content"><span className="panel-meta">A FOCUSED START · {language.toUpperCase()}</span><h2>Build one small solution at a time.</h2><p>{guide.focus}</p><div className="coding-starter"><strong>Try this:</strong> {guide.starter}</div></div>
      <span className="coding-focus-index">01</span>
    </section>

    <div className="coding-section-heading"><div><span className="section-kicker">TOPIC PRACTICE</span><p>Open a topic set on either external platform. Your selected language is guidance for your choice there.</p></div><span className="coding-external-note"><ExternalLink size={13} /> External practice</span></div>

    <div className="coding-topic-grid">{visibleTopics.map((topic, index) => {
      const Icon = topic.icon;
      return <article className="coding-topic-card" key={topic.title}>
        <div className="coding-topic-top"><span className="coding-topic-icon"><Icon size={18} /></span><span className="coding-topic-number">{String(index + 1).padStart(2, "0")}</span></div>
        <h2>{topic.title}</h2><p>{topic.description}</p>
        <div className="coding-topic-actions"><a href={topic.leetCodeUrl} target="_blank" rel="noopener noreferrer">LeetCode <ArrowUpRight size={14} /></a><a href={topic.codeChefUrl} target="_blank" rel="noopener noreferrer">CodeChef <ArrowUpRight size={14} /></a></div>
      </article>;
    })}</div>

    <aside className="coding-boundary-note"><ExternalLink size={15} /><p><strong>How this works:</strong> Pathway organizes topics and links to the providers. Code execution, submissions, verdicts and any account history remain on LeetCode or CodeChef; Pathway does not run or grade code.</p></aside>
  </div>;
}
