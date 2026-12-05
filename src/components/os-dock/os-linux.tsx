/* ------------------------------------------------------------------ */
/* OS Dock Popup — Linux CLI (Kali terminal + VS Code).                */
/* A working terminal (help, ls, pwd, whoami, neofetch, date, echo,   */
/* git status, git log, code <file>, clear) and a VS Code panel with   */
/* his REAL project files (Trap Tower GDScript, VoxelCraft JS,         */
/* portfolio TSX — the same contents as the dev-room Linux PC).       */
/* ------------------------------------------------------------------ */

import { useEffect, useRef, useState } from "react";
import { Code2, FileText, Folder, TerminalSquare } from "lucide-react";
import { GITHUB_STATS, PROFILE, VSCODE_PROJECTS } from "./os-data";

type TermLine = { text: string; kind: "out" | "cmd" | "err" };

const PROMPT = "ahmed@kali:~$";

function neofetch(): string[] {
  return [
    "ahmed@kali",
    "─────────────────────────",
    "OS:      Kali GNU/Linux Rolling x86_64",
    "Host:    Ahmed's dev machine",
    "Shell:   zsh",
    "Terminal: kali-terminal",
    "",
    `Name:    ${PROFILE.name}`,
    `Role:    ${PROFILE.role}`,
    `Study:   ${PROFILE.study}`,
    `CGPA:    ${PROFILE.cgpa}`,
    `GitHub:  Muhammad-Ahmad-CO · ${GITHUB_STATS.repos} repos · ${GITHUB_STATS.commits} commits · ${GITHUB_STATS.stars} stars`,
    `Portfolio: ${PROFILE.portfolio}`,
  ];
}

const HELP = [
  "Available commands:",
  "  help              show this list",
  "  ls                list projects",
  "  pwd               print working directory",
  "  whoami            who is logged in",
  "  neofetch          about this machine",
  "  date              current date and time",
  "  echo <text>       print text",
  "  git status        working tree status",
  "  git log           latest commit",
  "  code <file>       open a file in VS Code",
  "  clear             clear the terminal",
];

const PROJECT_DIRS = [
  "trap-tower/      Godot game · 44 doors, 216 levels",
  "voxelcraft/      Browser voxel game",
  "medilens/        AI health app · Meta Hackathon",
  "terraspeak/      Farming in every farmer's own language",
  "color-cover/     Android territory game",
  "t-roadster/      Godot racing game",
  "ahmadsportfolios/  This portfolio",
];

/* ------------------------- syntax highlight ------------------------ */

const KEYWORDS =
  /\b(const|var|let|func|function|return|if|elif|else|for|while|import|export|extends|class_name|from|new|this|null|true|false)\b/g;

function highlight(code: string, lang: string): React.ReactNode[] {
  // Tiny tokenizer: comments, strings, keywords. Good enough for a
  // readable editor view; the file contents themselves are real.
  return code.split("\n").map((line, li) => {
    const parts: React.ReactNode[] = [];
    let rest = line;
    let key = 0;
    const push = (text: string, cls?: string) => {
      if (text) parts.push(<span key={`${li}-${key++}`} className={cls}>{text}</span>);
    };
    while (rest.length > 0) {
      const commentAt = rest.indexOf("#");
      const slashAt = rest.indexOf("//");
      const quoteAt = Math.min(
        rest.indexOf('"') === -1 ? Infinity : rest.indexOf('"'),
        rest.indexOf("'") === -1 ? Infinity : rest.indexOf("'")
      );
      const cAt = commentAt === -1 ? Infinity : commentAt;
      const sAt = slashAt === -1 ? Infinity : slashAt;
      const firstComment = Math.min(cAt, sAt);
      if (firstComment === 0) {
        push(rest, "text-[#8b949e] italic");
        rest = "";
      } else if (quoteAt < firstComment && quoteAt !== Infinity) {
        const q = rest[quoteAt];
        const end = rest.indexOf(q, quoteAt + 1);
        const cut = end === -1 ? rest.length : end + 1;
        const before = rest.slice(0, quoteAt);
        pushKw(before);
        push(rest.slice(quoteAt, cut), "text-[#a5d6ff]");
        rest = rest.slice(cut);
      } else if (firstComment !== Infinity) {
        pushKw(rest.slice(0, firstComment));
        push(rest.slice(firstComment), "text-[#8b949e] italic");
        rest = "";
      } else {
        pushKw(rest);
        rest = "";
      }
      function pushKw(text: string) {
        let last = 0;
        for (const m of text.matchAll(KEYWORDS)) {
          const i = m.index ?? 0;
          if (i > last) push(text.slice(last, i));
          push(m[0], "text-[#ff7b72]");
          last = i + m[0].length;
        }
        if (last < text.length) push(text.slice(last));
      }
    }
    return (
      <div key={li} className="flex">
        <span className="w-8 shrink-0 select-none pr-3 text-right text-[#6e7681]">{li + 1}</span>
        <span className="whitespace-pre">{parts.length > 0 ? parts : " "}</span>
      </div>
    );
  });
}

/* ------------------------------ linux ------------------------------ */

export function LinuxDesktop() {
  const [tab, setTab] = useState<"terminal" | "code">("terminal");
  const [lines, setLines] = useState<TermLine[]>([
    { text: "Kali GNU/Linux Rolling — ahmed@kali", kind: "out" },
    { text: "Last login: today · Type 'help' to see commands.", kind: "out" },
    { text: "", kind: "out" },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [project, setProject] = useState(0);
  const [fileIdx, setFileIdx] = useState(0);
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const files = VSCODE_PROJECTS[project].files;
  const file = files[Math.min(fileIdx, files.length - 1)];
  const code = edits[file.path] ?? file.code;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, tab]);

  const openFile = (projName: string, fileName: string) => {
    const pi = VSCODE_PROJECTS.findIndex((p) => p.name === projName);
    if (pi === -1) return false;
    const fi = VSCODE_PROJECTS[pi].files.findIndex(
      (f) => f.path === fileName || f.path.split("/").pop() === fileName
    );
    if (fi === -1) return false;
    setProject(pi);
    setFileIdx(fi);
    setEditing(false);
    setSaved(false);
    setTab("code");
    return true;
  };

  const run = (raw: string) => {
    const cmd = raw.trim();
    const out: TermLine[] = [{ text: `${PROMPT} ${raw}`, kind: "cmd" }];
    if (cmd) {
      setHistory((h) => [cmd, ...h].slice(0, 50));
      setHistIdx(-1);
    }
    const [base, ...args] = cmd.split(/\s+/);
    switch (base) {
      case "":
        break;
      case "help":
        out.push(...HELP.map((t) => ({ text: t, kind: "out" as const })));
        break;
      case "ls":
        out.push(...PROJECT_DIRS.map((t) => ({ text: t, kind: "out" as const })));
        out.push({ text: "7 directories — every one shipped.", kind: "out" });
        break;
      case "pwd":
        out.push({ text: "/home/ahmed", kind: "out" });
        break;
      case "whoami":
        out.push({ text: "ahmed", kind: "out" });
        break;
      case "neofetch":
        out.push(...neofetch().map((t) => ({ text: t, kind: "out" as const })));
        break;
      case "date":
        out.push({ text: new Date().toString(), kind: "out" });
        break;
      case "echo":
        out.push({ text: args.join(" "), kind: "out" });
        break;
      case "clear":
        setLines([]);
        setInput("");
        return;
      case "git":
        if (args[0] === "status") {
          out.push(
            { text: "On branch main", kind: "out" },
            { text: "Your branch is up to date with 'origin/main'.", kind: "out" },
            { text: "nothing to commit, working tree clean", kind: "out" }
          );
        } else if (args[0] === "log") {
          out.push(
            { text: "commit b603d07 (HEAD -> main, origin/main)", kind: "out" },
            { text: "Author: Muhammad Ahmed", kind: "out" },
            { text: "Date:   5 Dec 2026", kind: "out" },
            { text: "", kind: "out" },
            { text: "    Replace Maison Home Store with DRAKON at 08", kind: "out" }
          );
        } else {
          out.push({ text: `git: unknown subcommand '${args[0] ?? ""}' — try 'git status' or 'git log'`, kind: "err" });
        }
        break;
      case "code": {
        const target = args[0];
        if (!target) {
          out.push({ text: "Usage: code <file> — e.g. code door_15_wraparound.gd", kind: "out" });
        } else if (openFile("trap-tower", target) || openFile("voxelcraft", target) || openFile("portfolio", target)) {
          out.push({ text: `Opening Visual Studio Code — ${target}`, kind: "out" });
        } else {
          out.push({ text: `code: no such file '${target}' — try 'ls' to see the projects`, kind: "err" });
        }
        break;
      }
      default:
        out.push({ text: `bash: ${base}: command not found — type 'help'`, kind: "err" });
    }
    setLines((prev) => [...prev, ...out]);
    setInput("");
  };

  return (
    <div className="flex h-full flex-col bg-[#0d1117] text-[#e6edf3]">
      {/* Tabs */}
      <div className="flex shrink-0 items-center gap-1 border-b border-white/10 bg-black/40 px-2 pt-1.5">
        <button
          type="button"
          onClick={() => setTab("terminal")}
          className={`flex items-center gap-1.5 rounded-t-md px-3 py-1.5 text-xs font-semibold ${
            tab === "terminal" ? "bg-[#0d1117] text-white" : "text-neutral-400 hover:text-white"
          }`}
        >
          <TerminalSquare className="h-3.5 w-3.5" /> Terminal
        </button>
        <button
          type="button"
          onClick={() => setTab("code")}
          className={`flex items-center gap-1.5 rounded-t-md px-3 py-1.5 text-xs font-semibold ${
            tab === "code" ? "bg-[#0d1117] text-white" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Code2 className="h-3.5 w-3.5" /> VS Code
        </button>
        <span className="ml-auto hidden text-[11px] text-neutral-500 sm:block">ahmed@kali — zsh</span>
      </div>

      {tab === "terminal" ? (
        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-auto p-3 font-mono text-[13px] leading-relaxed"
          onClick={() => document.getElementById("os-term-input")?.focus()}
        >
          {lines.map((l, i) => (
            <p key={i} className={l.kind === "cmd" ? "text-white" : l.kind === "err" ? "text-red-400" : "text-[#c9d1d9]"}>
              {l.text || " "}
            </p>
          ))}
          <p className="flex items-center gap-2 text-white">
            <span className="shrink-0 text-[#3fb950]">{PROMPT}</span>
            <input
              id="os-term-input"
              value={input}
              autoFocus
              autoComplete="off"
              spellCheck={false}
              aria-label="Terminal input"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") run(input);
                else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  const next = Math.min(histIdx + 1, history.length - 1);
                  if (history[next]) {
                    setHistIdx(next);
                    setInput(history[next]);
                  }
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const next = histIdx - 1;
                  setHistIdx(Math.max(next, -1));
                  setInput(next >= 0 ? history[next] : "");
                } else if (e.key === "l" && e.ctrlKey) {
                  e.preventDefault();
                  setLines([]);
                }
              }}
              className="w-full bg-transparent font-mono text-[13px] text-white caret-[#3fb950] outline-none"
            />
          </p>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1">
          {/* Explorer */}
          <div className="w-44 shrink-0 overflow-auto border-r border-white/10 bg-black/30 p-2 sm:w-52">
            <p className="px-1 pb-1 text-[11px] font-bold uppercase tracking-wide text-neutral-500">Explorer</p>
            {VSCODE_PROJECTS.map((p, pi) => (
              <div key={p.name} className="mb-1">
                <button
                  type="button"
                  onClick={() => {
                    setProject(pi);
                    setFileIdx(0);
                    setEditing(false);
                    setSaved(false);
                  }}
                  className={`flex w-full items-center gap-1.5 rounded px-1.5 py-1 text-left text-xs font-semibold ${
                    pi === project ? "bg-white/10 text-white" : "text-neutral-300"
                  }`}
                >
                  <Folder className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  {p.name}
                </button>
                {pi === project
                  ? p.files.map((f, fi) => (
                      <button
                        key={f.path}
                        type="button"
                        onClick={() => {
                          setFileIdx(fi);
                          setEditing(false);
                          setSaved(false);
                        }}
                        className={`flex w-full items-center gap-1.5 rounded py-0.5 pl-6 pr-1.5 text-left text-xs ${
                          fi === fileIdx ? "bg-white/10 text-white" : "text-neutral-400 hover:text-white"
                        }`}
                      >
                        <FileText className="h-3.5 w-3.5 shrink-0 text-neutral-500" />
                        <span className="truncate">{f.path.split("/").pop()}</span>
                      </button>
                    ))
                  : null}
              </div>
            ))}
          </div>
          {/* Editor */}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex shrink-0 items-center gap-2 border-b border-white/10 bg-black/40 px-3 py-1.5">
              <span className="truncate font-mono text-xs text-neutral-300">{file.path}</span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-neutral-400">{file.lang}</span>
              <span className="ml-auto flex shrink-0 items-center gap-2">
                {saved ? <span className="text-[11px] text-green-400">Saved ✓</span> : null}
                <button
                  type="button"
                  onClick={() => {
                    if (editing) {
                      setSaved(true);
                      setEditing(false);
                    } else {
                      setEditing(true);
                      setSaved(false);
                    }
                  }}
                  className="rounded bg-sky-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-sky-500"
                >
                  {editing ? "Save" : "Edit"}
                </button>
              </span>
            </div>
            <div className="min-h-0 flex-1 overflow-auto p-2 font-mono text-[12.5px] leading-relaxed">
              {editing ? (
                <textarea
                  value={code}
                  aria-label={`Edit ${file.path}`}
                  onChange={(e) => setEdits((prev) => ({ ...prev, [file.path]: e.target.value }))}
                  className="h-full w-full resize-none bg-transparent font-mono text-[12.5px] leading-relaxed text-[#e6edf3] outline-none"
                />
              ) : (
                highlight(code, file.lang)
              )}
            </div>
            <div className="flex shrink-0 items-center gap-3 border-t border-white/10 bg-[#007acc] px-3 py-1 text-[11px] text-white">
              <span>main*</span>
              <span>{file.lang}</span>
              <span className="ml-auto">UTF-8 · LF · {code.split("\n").length} lines</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
