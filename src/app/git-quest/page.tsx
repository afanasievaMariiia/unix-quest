'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Challenge {
  id: string;
  mission: string;
  hint: string;
  acceptedAnswers: string[];
  explanation: string;
  points: number;
}

interface Level {
  id: number;
  name: string;
  icon: string;
  color: string;
  bgGlow: string;
  description: string;
  challenges: Challenge[];
}

type LineType = 'command' | 'success' | 'error' | 'info' | 'hint' | 'system';
interface TerminalLine { type: LineType; content: string; }
interface Sparkle { id: number; x: number; y: number; emoji: string; size: number; }
type GameState = 'intro' | 'playing' | 'level-complete' | 'game-over' | 'victory';
type MascotMood = 'idle' | 'thinking' | 'happy' | 'sad' | 'celebrating';

// ─── Game Data ───────────────────────────────────────────────────────────────

const LEVELS: Level[] = [
  {
    id: 1,
    name: 'First Steps',
    icon: '🐣',
    color: 'text-sky-400',
    bgGlow: 'rgba(56,189,248,0.08)',
    description: 'Initialize repos and inspect their state',
    challenges: [
      {
        id: '1-1',
        mission: 'Initialize a new git repository in the current directory',
        hint: 'Two words: "git" + "initialize" abbreviated to 4 letters',
        acceptedAnswers: ['git init'],
        explanation: '`git init` creates a hidden `.git/` folder that tracks all your changes from now on.',
        points: 10,
      },
      {
        id: '1-2',
        mission: 'Check the status of your working directory and staging area',
        hint: 'Two words: "git" + a word meaning "current state"',
        acceptedAnswers: ['git status'],
        explanation: '`git status` shows which files are modified, staged, or untracked. Run it constantly!',
        points: 10,
      },
      {
        id: '1-3',
        mission: 'Show the full commit history of the repository',
        hint: 'Think of a "log" — a record of everything that happened',
        acceptedAnswers: ['git log'],
        explanation: '`git log` shows all commits with hash, author, date, and message. Press q to quit.',
        points: 10,
      },
      {
        id: '1-4',
        mission: 'Show a compact one-line commit history',
        hint: 'Use `git log` with a flag that means "one line per commit"',
        acceptedAnswers: ['git log --oneline'],
        explanation: '`git log --oneline` shows a condensed view: short hash + message. Much easier to scan!',
        points: 15,
      },
      {
        id: '1-5',
        mission: 'Display your current git version',
        hint: 'Almost every CLI tool supports a --version flag',
        acceptedAnswers: ['git --version', 'git -v'],
        explanation: '`git --version` shows the installed git version. Useful for debugging compatibility issues.',
        points: 10,
      },
    ],
  },
  {
    id: 2,
    name: 'Staging & Commits',
    icon: '📸',
    color: 'text-amber-400',
    bgGlow: 'rgba(251,191,36,0.08)',
    description: 'Stage files and save snapshots of your work',
    challenges: [
      {
        id: '2-1',
        mission: 'Stage a file called "index.html" for the next commit',
        hint: 'Use `git add` followed by the filename',
        acceptedAnswers: ['git add index.html'],
        explanation: '`git add index.html` moves the file to the staging area — the "lobby" before a commit.',
        points: 10,
      },
      {
        id: '2-2',
        mission: 'Stage ALL changed files in the current directory at once',
        hint: 'Use `git add` with a single dot (.) meaning "everything here"',
        acceptedAnswers: ['git add .'],
        explanation: '`git add .` stages all new and modified files. Be careful not to accidentally stage secrets!',
        points: 10,
      },
      {
        id: '2-3',
        mission: 'Commit staged changes with the message "initial commit"',
        hint: 'Use `git commit` with the -m flag for the message',
        acceptedAnswers: ['git commit -m "initial commit"', "git commit -m 'initial commit'"],
        explanation: '`git commit -m "message"` saves a snapshot. Write clear messages — your future self will thank you!',
        points: 15,
      },
      {
        id: '2-4',
        mission: 'Show the diff of changes that are staged (ready to commit)',
        hint: 'Use `git diff` with the --staged flag (alias: --cached)',
        acceptedAnswers: ['git diff --staged', 'git diff --cached'],
        explanation: '`git diff --staged` shows exactly what will be included in your next commit.',
        points: 20,
      },
      {
        id: '2-5',
        mission: 'Unstage "index.html" without discarding your changes',
        hint: 'Use `git restore` with the --staged flag on the filename',
        acceptedAnswers: ['git restore --staged index.html', 'git reset HEAD index.html', 'git reset index.html'],
        explanation: '`git restore --staged index.html` removes it from staging but keeps your edits in the file.',
        points: 20,
      },
    ],
  },
  {
    id: 3,
    name: 'Branching',
    icon: '🌿',
    color: 'text-emerald-400',
    bgGlow: 'rgba(52,211,153,0.08)',
    description: 'Create and navigate parallel lines of work',
    challenges: [
      {
        id: '3-1',
        mission: 'List all local branches in the repository',
        hint: 'Just `git` + the word for "branch" (no extra args needed)',
        acceptedAnswers: ['git branch'],
        explanation: '`git branch` lists all local branches. The current branch is marked with an asterisk (*).',
        points: 10,
      },
      {
        id: '3-2',
        mission: 'Create a new branch called "feature"',
        hint: 'Use `git branch` followed by the branch name',
        acceptedAnswers: ['git branch feature'],
        explanation: '`git branch feature` creates the branch but doesn\'t switch to it. Think of it as a bookmark.',
        points: 10,
      },
      {
        id: '3-3',
        mission: 'Switch to the branch called "feature"',
        hint: 'Use either `git checkout` or the newer `git switch` command',
        acceptedAnswers: ['git checkout feature', 'git switch feature'],
        explanation: '`git switch feature` (or `git checkout feature`) moves your HEAD to that branch.',
        points: 10,
      },
      {
        id: '3-4',
        mission: 'Create AND immediately switch to a new branch called "hotfix"',
        hint: 'Use `git switch -c` or `git checkout -b` — the -c/-b flag means "create"',
        acceptedAnswers: ['git checkout -b hotfix', 'git switch -c hotfix'],
        explanation: '`git switch -c hotfix` creates and switches in one step — the most common branching workflow!',
        points: 20,
      },
      {
        id: '3-5',
        mission: 'Delete the local branch called "feature"',
        hint: 'Use `git branch` with the -d flag (safe delete)',
        acceptedAnswers: ['git branch -d feature', 'git branch -D feature'],
        explanation: '`git branch -d feature` deletes it safely (warns if unmerged). Use -D to force delete.',
        points: 15,
      },
    ],
  },
  {
    id: 4,
    name: 'Remotes & Sync',
    icon: '🌐',
    color: 'text-violet-400',
    bgGlow: 'rgba(167,139,250,0.08)',
    description: 'Connect and sync with remote repositories',
    challenges: [
      {
        id: '4-1',
        mission: 'Show all remote connections and their URLs',
        hint: 'Use `git remote` with the -v flag (verbose)',
        acceptedAnswers: ['git remote -v'],
        explanation: '`git remote -v` shows all remotes (like "origin") with their fetch and push URLs.',
        points: 10,
      },
      {
        id: '4-2',
        mission: 'Download remote changes without merging them into your branch',
        hint: 'Think "fetch" — grab the data but don\'t apply it yet',
        acceptedAnswers: ['git fetch', 'git fetch origin'],
        explanation: '`git fetch` downloads changes to your local copy of the remote branches without touching your work.',
        points: 15,
      },
      {
        id: '4-3',
        mission: 'Fetch AND merge changes from origin/main into your current branch',
        hint: 'Use `git pull` — it fetches + merges in one command',
        acceptedAnswers: ['git pull', 'git pull origin main', 'git pull origin master'],
        explanation: '`git pull origin main` is shorthand for `git fetch` + `git merge origin/main`.',
        points: 15,
      },
      {
        id: '4-4',
        mission: 'Push your current branch commits up to the remote',
        hint: 'The opposite of pull — "push" your changes up',
        acceptedAnswers: ['git push', 'git push origin main', 'git push origin master', 'git push origin HEAD'],
        explanation: '`git push` sends your commits to the remote repository so others (and GitHub) can see them.',
        points: 15,
      },
      {
        id: '4-5',
        mission: 'List all remote-tracking branches',
        hint: 'Use `git branch` with the -r flag (remote)',
        acceptedAnswers: ['git branch -r'],
        explanation: '`git branch -r` shows branches that exist on the remote, like `origin/main` or `origin/feature`.',
        points: 20,
      },
    ],
  },
  {
    id: 5,
    name: 'History & Fixes',
    icon: '🔍',
    color: 'text-rose-400',
    bgGlow: 'rgba(251,113,133,0.08)',
    description: 'Inspect history and undo mistakes',
    challenges: [
      {
        id: '5-1',
        mission: 'Show what changed in the most recent commit (diff + metadata)',
        hint: 'Just two words: "git" + "show" — it shows the last commit',
        acceptedAnswers: ['git show'],
        explanation: '`git show` displays the commit metadata and the full diff of what changed.',
        points: 10,
      },
      {
        id: '5-2',
        mission: 'See who last modified each line of "app.js" and when',
        hint: 'There\'s a command that assigns "blame" to each line\'s author',
        acceptedAnswers: ['git blame app.js'],
        explanation: '`git blame app.js` annotates each line with the commit hash and author who last changed it.',
        points: 15,
      },
      {
        id: '5-3',
        mission: 'Search commit messages for the word "fix"',
        hint: 'Use `git log` with the --grep flag followed by the search term',
        acceptedAnswers: ['git log --grep="fix"', "git log --grep='fix'", 'git log --grep fix', 'git log --grep="Fix"'],
        explanation: '`git log --grep="fix"` filters commit history to only show commits whose message matches.',
        points: 20,
      },
      {
        id: '5-4',
        mission: 'Discard ALL unstaged changes in your working directory',
        hint: 'Use `git restore` with a dot (.) to restore everything',
        acceptedAnswers: ['git restore .', 'git checkout .', 'git checkout -- .'],
        explanation: '`git restore .` reverts all unstaged edits. Warning: this is irreversible — changes are gone!',
        points: 20,
      },
      {
        id: '5-5',
        mission: 'Create a tag called "v1.0" on the current commit',
        hint: 'Use `git tag` followed by the tag name',
        acceptedAnswers: ['git tag v1.0'],
        explanation: '`git tag v1.0` marks the current commit. Tags are great for marking releases!',
        points: 15,
      },
    ],
  },
];

const TOTAL_CHALLENGES = LEVELS.reduce((sum, l) => sum + l.challenges.length, 0);
const MAX_SCORE = LEVELS.flatMap(l => l.challenges).reduce((sum, c) => sum + c.points, 0);
const MAX_LIVES = 3;
const HINT_PENALTY = 5;
const MAX_ATTEMPTS = 2;

const MASCOT_STATES: Record<MascotMood, { emoji: string; message: string }> = {
  idle:        { emoji: '😺', message: 'Meow! Let\'s learn some git!' },
  thinking:    { emoji: '🐱', message: 'Hmm... think paw-sitively!' },
  happy:       { emoji: '😸', message: 'Purrfect git command! 🌿' },
  sad:         { emoji: '🙀', message: 'Merge conflict in my heart! Try again!' },
  celebrating: { emoji: '🐈', message: 'You\'re a git-nius! 🎉' },
};

const CORRECT_QUIPS = [
  'Committed! 🌿', 'Branch-tastic! 😸', 'Merge-nificent! 🔀',
  'Git-nius move! 💡', 'Purrfectly staged! 📸', 'No conflicts here! ✨',
  'Push-ively great! 🚀', 'That\'s the commit-ment! 🎊',
];

const WRONG_QUIPS = [
  'Merge conflict detected! 🙀 Try again', 'Hiss! That\'s not quite right 🐱',
  'Don\'t rebase your confidence! Try again 💪', 'Cat-astrophic command... check the hint! 💡',
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function normalize(cmd: string): string {
  return cmd.trim().replace(/\s+/g, ' ').toLowerCase();
}

function isCorrect(input: string, accepted: string[]): boolean {
  const n = normalize(input);
  return accepted.some(a => normalize(a) === n);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ─── Sound Effects ────────────────────────────────────────────────────────────

function playPurr() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 90;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 28;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 30;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.18, ctx.currentTime + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.75);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime); lfo.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.75); lfo.stop(ctx.currentTime + 0.75);
    setTimeout(() => ctx.close(), 900);
  } catch { /* audio not supported */ }
}

function playMeow() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(620, ctx.currentTime + 0.12);
    osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.32);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.06);
    gain.gain.setValueAtTime(0.22, ctx.currentTime + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.4);
    setTimeout(() => ctx.close(), 600);
  } catch { /* audio not supported */ }
}

// ─── Stars Background ─────────────────────────────────────────────────────────

function StarField() {
  const stars = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    x: (i * 7 + 13) % 100,
    y: (i * 11 + 7) % 100,
    size: i % 3 === 0 ? 3 : i % 2 === 0 ? 2 : 1.5,
    delay: (i * 0.3) % 4,
    duration: 2 + (i % 4),
  }));
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {stars.map(s => (
        <div key={s.id} className="absolute rounded-full bg-white animate-star-twinkle"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size,
            animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }} />
      ))}
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function GitQuestPage() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [combo, setCombo] = useState(0);
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<TerminalLine[]>([]);
  const [gameState, setGameState] = useState<GameState>('intro');
  const [mascotMood, setMascotMood] = useState<MascotMood>('idle');
  const [showHint, setShowHint] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);
  const [scoreAnim, setScoreAnim] = useState(false);
  const [terminalShake, setTerminalShake] = useState(false);
  const [missionKey, setMissionKey] = useState(0);
  const [floatingText, setFloatingText] = useState<{ id: number; text: string; x: number } | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundEnabledRef = useRef(true);

  function toggleSound() {
    const next = !soundEnabledRef.current;
    soundEnabledRef.current = next;
    setSoundEnabled(next);
  }

  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);
  const sparkleCounter = useRef(0);
  const floatingCounter = useRef(0);

  const currentLevel = LEVELS[levelIndex];
  const currentChallenge = currentLevel?.challenges[challengeIndex];
  const completedChallenges =
    LEVELS.slice(0, levelIndex).reduce((sum, l) => sum + l.challenges.length, 0) + challengeIndex;
  const progressPercent = (completedChallenges / TOTAL_CHALLENGES) * 100;

  useEffect(() => {
    if (terminalRef.current) terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
  }, [lines]);

  useEffect(() => {
    if (gameState === 'playing' && !transitioning) inputRef.current?.focus();
  }, [gameState, challengeIndex, levelIndex, transitioning]);

  useEffect(() => {
    if (mascotMood === 'happy' || mascotMood === 'sad') {
      const t = setTimeout(() => setMascotMood('idle'), 2000);
      return () => clearTimeout(t);
    }
  }, [mascotMood]);

  function addLine(type: LineType, content: string) {
    setLines(prev => [...prev, { type, content }]);
  }

  function triggerSparkles() {
    const newSparkles = Array.from({ length: 8 }, (_, i) => ({
      id: sparkleCounter.current++,
      x: 20 + Math.random() * 60,
      y: 20 + Math.random() * 60,
      emoji: pick(['✨', '⭐', '🌟', '💫', '🎊', '🌿', '😸', '🐾']),
      size: 16 + Math.random() * 16,
    }));
    setSparkles(newSparkles);
    setTimeout(() => setSparkles([]), 800);
  }

  function triggerFloatingText(text: string) {
    const id = floatingCounter.current++;
    setFloatingText({ id, text, x: 30 + Math.random() * 40 });
    setTimeout(() => setFloatingText(null), 900);
  }

  function triggerScorePop() {
    setScoreAnim(true);
    setTimeout(() => setScoreAnim(false), 400);
  }

  function advanceChallenge(lvlIdx: number, chalIdx: number) {
    const nextChalIdx = chalIdx + 1;
    setWrongAttempts(0); setShowHint(false); setHintUsed(false);
    setTransitioning(false); setMissionKey(k => k + 1);
    if (nextChalIdx < LEVELS[lvlIdx].challenges.length) {
      setChallengeIndex(nextChalIdx);
      addLine('system', '  ' + '·'.repeat(44));
    } else {
      const nextLvlIdx = lvlIdx + 1;
      if (nextLvlIdx < LEVELS.length) setGameState('level-complete');
      else { setGameState('victory'); setMascotMood('celebrating'); }
    }
  }

  function startGame() {
    setLines([]); setGameState('playing'); setMascotMood('idle');
    setTimeout(() => {
      addLine('system', `  😺 Meow! I'm Prof. Whiskers. Let's learn git together!`);
      addLine('system', `  Type git commands to complete each mission. I'll guide you! 🌿`);
      addLine('system', `  ${currentLevel.icon} Level 1: ${LEVELS[0].name} — ${LEVELS[0].description}`);
      addLine('system', '  ' + '─'.repeat(44));
    }, 0);
  }

  function handleSubmit() {
    if (!input.trim() || gameState !== 'playing' || transitioning) return;
    const cmd = input.trim();
    addLine('command', `  $ ${cmd}`);
    setCmdHistory(prev => [cmd, ...prev.slice(0, 49)]);
    setHistoryIdx(-1); setInput(''); setMascotMood('thinking');

    setTimeout(() => {
      if (isCorrect(cmd, currentChallenge.acceptedAnswers)) {
        const basePoints = hintUsed ? Math.max(5, currentChallenge.points - HINT_PENALTY) : currentChallenge.points;
        const comboBonus = combo >= 4 ? 10 : combo >= 2 ? 5 : 0;
        const totalPts = basePoints + comboBonus;
        setScore(prev => prev + totalPts);
        setCombo(c => c + 1);
        setMascotMood('happy');
        triggerSparkles(); triggerScorePop();
        if (soundEnabledRef.current) playPurr();
        const quip = pick(CORRECT_QUIPS);
        const bonusMsg = comboBonus > 0 ? ` (+${comboBonus} combo bonus 🔥)` : '';
        addLine('success', `  ✓ ${quip}  +${totalPts} pts${bonusMsg}`);
        addLine('info', `  ↳ ${currentChallenge.explanation}`);
        triggerFloatingText(`+${totalPts} pts`);
        setTransitioning(true);
        setTimeout(() => advanceChallenge(levelIndex, challengeIndex), 1000);
      } else {
        const newWrong = wrongAttempts + 1;
        setWrongAttempts(newWrong); setCombo(0); setMascotMood('sad');
        setTerminalShake(true); setTimeout(() => setTerminalShake(false), 500);
        if (soundEnabledRef.current) playMeow();
        if (newWrong >= MAX_ATTEMPTS) {
          const newLives = lives - 1; setLives(newLives);
          addLine('error', `  ✗ The answer was: ${currentChallenge.acceptedAnswers[0]}`);
          addLine('info', `  ↳ ${currentChallenge.explanation}`);
          setTransitioning(true);
          if (newLives <= 0) setTimeout(() => setGameState('game-over'), 1500);
          else setTimeout(() => advanceChallenge(levelIndex, challengeIndex), 1500);
        } else {
          addLine('error', `  ✗ ${pick(WRONG_QUIPS)}`);
          if (!hintUsed) {
            addLine('hint', `  😺 Prof. Whiskers: ${currentChallenge.hint}`);
            setHintUsed(true);
          }
          setShowHint(true);
        }
      }
    }, 80);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleSubmit();
    else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const idx = Math.min(historyIdx + 1, cmdHistory.length - 1);
      setHistoryIdx(idx); setInput(cmdHistory[idx] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const idx = Math.max(historyIdx - 1, -1);
      setHistoryIdx(idx); setInput(idx === -1 ? '' : cmdHistory[idx]);
    }
  }

  function useHintButton() {
    if (!hintUsed) {
      setHintUsed(true);
      addLine('hint', `  😺 Prof. Whiskers: ${currentChallenge.hint}`);
    }
    setShowHint(true);
  }

  function continueToNextLevel() {
    const nextLvlIdx = levelIndex + 1;
    setLevelIndex(nextLvlIdx); setChallengeIndex(0); setWrongAttempts(0);
    setShowHint(false); setHintUsed(false); setMascotMood('idle'); setMissionKey(k => k + 1);
    addLine('system', '  ' + '═'.repeat(44));
    addLine('system', `  ${LEVELS[nextLvlIdx].icon} Level ${nextLvlIdx + 1}: ${LEVELS[nextLvlIdx].name} — ${LEVELS[nextLvlIdx].description}`);
    addLine('system', '  ' + '─'.repeat(44));
    setGameState('playing');
  }

  function restart() {
    setLevelIndex(0); setChallengeIndex(0); setScore(0); setLives(MAX_LIVES);
    setCombo(0); setInput(''); setLines([]); setShowHint(false); setHintUsed(false);
    setWrongAttempts(0); setTransitioning(false); setCmdHistory([]); setHistoryIdx(-1);
    setSparkles([]); setFloatingText(null); setMascotMood('idle'); setMissionKey(0);
    setGameState('intro');
  }

  const lineColors: Record<LineType, string> = {
    command: 'text-white/90', success: 'text-emerald-400', error: 'text-rose-400',
    info: 'text-amber-300/80', hint: 'text-cyan-400', system: 'text-white/25',
  };

  const mascot = MASCOT_STATES[mascotMood];

  // ─── Intro ────────────────────────────────────────────────────────────────

  if (gameState === 'intro') {
    return (
      <div className="min-h-screen bg-[#080b14] flex items-center justify-center p-6 relative overflow-hidden">
        <StarField />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full opacity-20 blur-3xl bg-emerald-500 pointer-events-none" />
        <div className="relative max-w-lg w-full z-10">
          <div className="text-center mb-8">
            <div className="text-6xl mb-2 animate-bounce-slow">😺</div>
            <div className="text-white/30 text-xs font-semibold uppercase tracking-widest mb-2">Prof. Whiskers presents</div>
            <h1 className="text-5xl font-bold text-white mb-2 tracking-tight" style={{ fontFamily: 'var(--font-poppins)' }}>
              Git Quest
            </h1>
            <p className="text-white/40 text-base">Master git commands — one commit at a time 🌿</p>
          </div>

          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 mb-4 backdrop-blur-sm">
            <div className="text-white/30 text-xs uppercase tracking-widest mb-4 font-semibold">
              5 Levels · {TOTAL_CHALLENGES} Challenges · {MAX_SCORE} pts max
            </div>
            <div className="space-y-2.5">
              {LEVELS.map(level => (
                <div key={level.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0"
                    style={{ background: level.bgGlow.replace('0.08', '0.15') }}>
                    {level.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-semibold ${level.color}`}>{level.name}</div>
                    <div className="text-white/30 text-xs truncate">{level.description}</div>
                  </div>
                  <div className="text-white/20 text-xs shrink-0">{level.challenges.length} ch.</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-5 mb-5 backdrop-blur-sm">
            <div className="text-white/30 text-xs uppercase tracking-widest mb-3 font-semibold">Prof. Whiskers&apos; Rules 🐾</div>
            <div className="space-y-2 text-sm text-white/50">
              <div className="flex gap-2"><span>⌨️</span><span>Type the correct git command and press <kbd className="bg-white/10 text-white/70 px-1.5 py-0.5 rounded text-xs font-mono">Enter</kbd></span></div>
              <div className="flex gap-2"><span>↕️</span><span>Use <kbd className="bg-white/10 text-white/70 px-1 py-0.5 rounded text-xs font-mono">↑↓</kbd> arrows to browse command history</span></div>
              <div className="flex gap-2"><span>❤️</span><span>3 lives — 2 tries per challenge before losing one</span></div>
              <div className="flex gap-2"><span>🔥</span><span>Combo streak bonuses for consecutive correct answers!</span></div>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={startGame}
              className="flex-1 bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-3.5 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-emerald-900/50"
              style={{ fontFamily: 'var(--font-poppins)' }}>
              git commit --start 😺
            </button>
            <Link href="/" className="px-5 py-3.5 border border-white/10 text-white/40 hover:text-white/60 hover:border-white/20 rounded-xl transition-all text-sm">
              ← Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── Game Over ────────────────────────────────────────────────────────────

  if (gameState === 'game-over') {
    return (
      <div className="min-h-screen bg-[#080b14] flex items-center justify-center p-6 relative overflow-hidden">
        <StarField />
        <div className="relative z-10 max-w-sm w-full text-center">
          <div className="text-6xl mb-4 animate-mascot-sad">🙀</div>
          <div className="text-white/30 text-sm mb-1 italic">&ldquo;Fatal: repository not found&rdquo; — Prof. Whiskers</div>
          <h1 className="text-3xl font-bold text-rose-400 mb-1" style={{ fontFamily: 'var(--font-poppins)' }}>Game Over</h1>
          <p className="text-white/30 mb-8 text-sm">Out of lives — but every commit is a learning experience!</p>
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6 mb-6">
            <div className="text-5xl font-bold text-white font-mono mb-1">{score}</div>
            <div className="text-white/30 text-sm">points scored</div>
            <div className="mt-3 h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-rose-400 rounded-full" style={{ width: `${(score / MAX_SCORE) * 100}%` }} />
            </div>
            <div className="mt-2 text-white/25 text-xs">{completedChallenges} / {TOTAL_CHALLENGES} challenges completed</div>
          </div>
          <button onClick={restart} className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl transition-all hover:scale-[1.02]">
            git reset --try-again 💪
          </button>
        </div>
      </div>
    );
  }

  // ─── Victory ──────────────────────────────────────────────────────────────

  if (gameState === 'victory') {
    const pct = Math.round((score / MAX_SCORE) * 100);
    const medal = pct >= 90 ? '🥇' : pct >= 70 ? '🥈' : '🥉';
    return (
      <div className="min-h-screen bg-[#080b14] flex items-center justify-center p-6 relative overflow-hidden">
        <StarField />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full opacity-25 blur-3xl bg-emerald-400 pointer-events-none" />
        <div className="relative z-10 max-w-sm w-full text-center">
          <div className="text-7xl mb-2 animate-bounce-slow">{medal}</div>
          <div className="text-5xl mb-2 animate-mascot-happy">🐱</div>
          <div className="text-white/30 text-sm mb-1 italic">&ldquo;You&apos;re a git-nius!&rdquo; — Prof. Whiskers 🎉</div>
          <h1 className="text-3xl font-bold text-emerald-400 mb-1" style={{ fontFamily: 'var(--font-poppins)' }}>
            Branch Master!
          </h1>
          <p className="text-white/40 mb-8 text-sm">You mastered all {TOTAL_CHALLENGES} git challenges!</p>
          <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-6 mb-6">
            <div className="text-6xl font-bold text-white font-mono mb-1">{score}</div>
            <div className="text-white/30 text-sm">{score} / {MAX_SCORE} points ({pct}%)</div>
            <div className="mt-3 h-2 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-3 flex justify-center gap-1">{'❤️'.repeat(lives)}{'🖤'.repeat(MAX_LIVES - lives)}</div>
            <div className="mt-1 text-white/30 text-xs">{lives === MAX_LIVES ? '🌟 Flawless! No lives lost!' : `${lives} life${lives !== 1 ? 's' : ''} remaining`}</div>
          </div>
          <div className="flex gap-3">
            <button onClick={restart} className="flex-1 bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl transition-all hover:scale-[1.02]">
              Play Again
            </button>
            <Link href="/" className="flex-1 border border-white/10 text-white/40 hover:text-white/60 hover:border-white/20 py-3 rounded-xl transition-all text-sm">
              ← Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ─── Level Complete ───────────────────────────────────────────────────────

  if (gameState === 'level-complete') {
    const nextLevel = LEVELS[levelIndex + 1];
    return (
      <div className="min-h-screen bg-[#080b14] flex items-center justify-center p-6 relative overflow-hidden">
        <StarField />
        <div className="relative z-10 max-w-sm w-full text-center">
          <div className="text-5xl mb-2 animate-mascot-happy">😸</div>
          <div className="text-4xl mb-2">{currentLevel.icon}</div>
          <div className="text-white/30 text-sm mb-1 italic">&ldquo;Claw-some commit!&rdquo; — Prof. Whiskers</div>
          <h1 className={`text-3xl font-bold mb-1 ${currentLevel.color}`} style={{ fontFamily: 'var(--font-poppins)' }}>
            Level {currentLevel.id} Complete!
          </h1>
          <p className="text-white/40 mb-1 text-sm">{currentLevel.name}</p>
          <p className="text-white/20 text-xs mb-8">All {currentLevel.challenges.length} challenges cleared ✓ 🐾</p>
          {nextLevel && (
            <div className="bg-white/[0.04] border border-white/10 rounded-2xl p-5 mb-6 text-left">
              <div className="text-white/25 text-xs uppercase tracking-widest mb-3">Next Level</div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ background: nextLevel.bgGlow.replace('0.08', '0.2') }}>
                  {nextLevel.icon}
                </div>
                <div>
                  <div className={`font-bold text-lg ${nextLevel.color}`}>{nextLevel.name}</div>
                  <div className="text-white/30 text-sm">{nextLevel.description}</div>
                </div>
              </div>
            </div>
          )}
          <button onClick={continueToNextLevel}
            className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-bold py-3.5 rounded-xl transition-all hover:scale-[1.02]">
            Continue → Level {levelIndex + 2}
          </button>
        </div>
      </div>
    );
  }

  // ─── Main Game ────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#080b14] flex flex-col relative overflow-hidden"
      onClick={() => !transitioning && inputRef.current?.focus()}>
      <StarField />

      <div className="absolute top-0 right-0 w-96 h-96 rounded-full blur-3xl pointer-events-none transition-all duration-1000"
        style={{ background: currentLevel.bgGlow.replace('0.08', '0.12') }} />

      {sparkles.map(s => (
        <div key={s.id} className="absolute pointer-events-none animate-sparkle-spin z-50"
          style={{ left: `${s.x}%`, top: `${s.y}%`, fontSize: s.size }}>{s.emoji}</div>
      ))}
      {floatingText && (
        <div className="absolute z-50 font-bold text-emerald-400 text-lg pointer-events-none animate-fly-up font-mono"
          style={{ left: `${floatingText.x}%`, top: '30%' }}>{floatingText.text}</div>
      )}

      {/* Header */}
      <header className="relative z-10 border-b border-white/[0.06] px-4 py-2.5 flex items-center gap-3 shrink-0 backdrop-blur-sm bg-black/20">
        <Link href="/" className="text-white/20 hover:text-white/50 text-xs transition-colors" onClick={e => e.stopPropagation()}>
          ← Home
        </Link>
        <div className="flex items-center gap-1.5">
          <span>🌿</span>
          <span className="text-white font-bold text-sm" style={{ fontFamily: 'var(--font-poppins)' }}>Git Quest</span>
          <span className="text-white/20 text-xs hidden sm:inline">with Prof. Whiskers</span>
        </div>
        <div className="hidden md:flex items-center gap-0.5 mx-auto">
          {LEVELS.map((level, idx) => (
            <div key={level.id} className="flex items-center">
              <div className={`px-2 py-0.5 rounded text-xs font-medium transition-all ${
                idx === levelIndex ? `${level.color} bg-white/[0.06]` :
                idx < levelIndex ? 'text-white/25' : 'text-white/10'}`}>
                {level.icon} <span className="hidden lg:inline">{level.name}</span>
              </div>
              {idx < LEVELS.length - 1 && <span className="text-white/10 text-xs">›</span>}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 shrink-0 ml-auto md:ml-0">
          {combo >= 2 && <div className="text-orange-400 text-xs font-bold animate-pulse">🔥 ×{combo}</div>}
          <span className={`text-amber-400 font-mono font-bold text-sm transition-all ${scoreAnim ? 'animate-score-pop' : ''}`}>
            {score} pts
          </span>
          <span className="font-mono text-sm">{'❤️'.repeat(lives)}{'🖤'.repeat(MAX_LIVES - lives)}</span>
          <button onClick={e => { e.stopPropagation(); toggleSound(); }}
            className="text-white/30 hover:text-white/60 transition-colors text-base" title={soundEnabled ? 'Mute' : 'Unmute'}>
            {soundEnabled ? '🔊' : '🔇'}
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="relative z-10 flex flex-1 overflow-hidden" style={{ height: 'calc(100vh - 48px)' }}>

        {/* Left panel */}
        <div className="w-72 border-r border-white/[0.06] flex flex-col shrink-0 overflow-hidden backdrop-blur-sm bg-black/10">

          {/* Prof. Whiskers */}
          <div className="p-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <div className={`text-4xl transition-all select-none ${
                  mascotMood === 'happy' ? 'animate-mascot-happy' : mascotMood === 'sad' ? 'animate-mascot-sad' :
                  mascotMood === 'celebrating' ? 'animate-bounce' : mascotMood === 'thinking' ? 'animate-pulse-slow' : ''}`}>
                  {mascot.emoji}
                </div>
                <div className="absolute -bottom-1 -right-1 text-[10px] opacity-30">🐾</div>
              </div>
              <div>
                <div className="text-white/50 text-xs font-semibold">Prof. Whiskers</div>
                <div className="text-white/30 text-xs italic leading-snug mt-0.5">&ldquo;{mascot.message}&rdquo;</div>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="p-4 border-b border-white/[0.06]">
            <div className={`text-xs font-bold uppercase tracking-wider mb-0.5 ${currentLevel.color}`}>
              {currentLevel.icon} {currentLevel.name}
            </div>
            <div className="text-white/20 text-xs mb-2.5">Challenge {challengeIndex + 1} / {currentLevel.challenges.length}</div>
            <div className="flex gap-1">
              {currentLevel.challenges.map((_, idx) => (
                <div key={idx} className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                  idx < challengeIndex ? 'bg-emerald-500' : idx === challengeIndex ? 'bg-emerald-400' : 'bg-white/10'}`} />
              ))}
            </div>
          </div>

          {/* Mission */}
          <div key={missionKey} className="p-4 flex-1 animate-slide-in-up">
            <div className="text-white/25 text-xs uppercase tracking-widest mb-2 font-semibold">Mission</div>
            <div className="text-white text-sm leading-relaxed font-medium mb-4">{currentChallenge.mission}</div>
            {wrongAttempts > 0 && !transitioning && (
              <div className="mb-3">
                <div className="text-white/25 text-xs mb-1">Attempts</div>
                <div className="flex gap-1">
                  {Array.from({ length: MAX_ATTEMPTS }).map((_, i) => (
                    <div key={i} className={`h-1.5 flex-1 rounded-full ${i < wrongAttempts ? 'bg-rose-500' : 'bg-white/10'}`} />
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-white/20">Reward:</span>
              <span className="text-amber-400 font-mono font-bold">
                +{hintUsed ? Math.max(5, currentChallenge.points - HINT_PENALTY) : currentChallenge.points} pts
              </span>
              {hintUsed && <span className="text-rose-500/50 font-mono">hint −{HINT_PENALTY}</span>}
              {combo >= 2 && <span className="text-orange-400">+{combo >= 4 ? 10 : 5} 🔥</span>}
            </div>
          </div>

          {/* Hint */}
          <div className="p-4 border-t border-white/[0.06]">
            {showHint ? (
              <div className="bg-cyan-950/40 border border-cyan-800/30 rounded-xl p-3 animate-slide-in-up">
                <div className="text-cyan-400 text-xs font-bold mb-1.5">😺 Prof. Whiskers says...</div>
                <div className="text-cyan-300/70 text-xs leading-relaxed">{currentChallenge.hint}</div>
              </div>
            ) : (
              <button onClick={e => { e.stopPropagation(); useHintButton(); }}
                className="w-full text-xs text-white/20 hover:text-cyan-400 border border-white/[0.06] hover:border-cyan-800/40 py-2 rounded-xl transition-all hover:bg-cyan-950/20">
                🐱 Ask Prof. Whiskers (−{HINT_PENALTY} pts)
              </button>
            )}
          </div>

          {/* Overall progress */}
          <div className="px-4 pb-4">
            <div className="flex justify-between text-xs text-white/20 mb-1.5">
              <span>Overall Progress</span><span>{completedChallenges}/{TOTAL_CHALLENGES}</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>
        </div>

        {/* Terminal */}
        <div className={`flex-1 flex flex-col min-w-0 transition-all ${terminalShake ? 'animate-shake' : ''}`}>
          <div className="flex items-center gap-1.5 px-4 py-2 bg-black/30 border-b border-white/[0.06] shrink-0">
            <div className="w-3 h-3 rounded-full bg-rose-500/60" />
            <div className="w-3 h-3 rounded-full bg-amber-500/60" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
            <span className="ml-3 text-white/20 text-xs font-mono">
              prof-whiskers — {currentLevel.name.toLowerCase()} — git bash 🐱
            </span>
          </div>
          <div ref={terminalRef} className="flex-1 overflow-y-auto p-5 font-mono text-sm" style={{ lineHeight: '1.75' }}>
            {lines.map((line, idx) => (
              <div key={idx} className={`whitespace-pre-wrap break-all ${lineColors[line.type]}`}>{line.content}</div>
            ))}
            {gameState === 'playing' && !transitioning && (
              <div className="mt-3 text-white/15 text-xs pb-1">▸ {currentChallenge.mission}</div>
            )}
            {transitioning && <div className="mt-2 text-emerald-400/50 text-xs animate-pulse">⏳ loading next challenge...</div>}
          </div>
          <div className="border-t border-white/[0.06] px-5 py-3.5 bg-black/20 shrink-0">
            <div className="flex items-center gap-2.5 font-mono text-sm">
              <span className={`shrink-0 font-bold transition-colors ${transitioning ? 'text-white/10' : 'text-emerald-400'}`}>$</span>
              <input ref={inputRef} type="text" value={input}
                onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
                onClick={e => e.stopPropagation()}
                className="flex-1 bg-transparent text-white/90 outline-none placeholder-white/10 disabled:opacity-30"
                placeholder={transitioning ? '' : 'type your git command...'}
                autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} disabled={transitioning} />
              {input && !transitioning && (
                <button onClick={e => { e.stopPropagation(); handleSubmit(); }}
                  className="text-white/20 hover:text-emerald-400 text-xs transition-colors shrink-0">Enter ↵</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
