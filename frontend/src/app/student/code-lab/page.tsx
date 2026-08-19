'use client';

import React, { useState, useEffect } from 'react';
import { 
    Terminal, 
    Play, 
    Code2, 
    RotateCcw, 
    Save, 
    Copy, 
    Check, 
    Sparkles, 
    Keyboard, 
    Layers, 
    Eye, 
    Trash2, 
    FileCode, 
    Smartphone, 
    Monitor,
    Zap,
    Download,
    Share2,
    Shield
} from 'lucide-react';

const STARTER_PROJECTS = [
    {
        id: 'ts-algo',
        title: 'Algorithms & System Logic (TypeScript)',
        desc: 'Fast algorithmic processing and data structure traversal with sub-millisecond benchmark.',
        code: `// ⚡ YASYNX Engine // High-Performance Algorithm Benchmark
interface BenchmarkResult {
    operations: number;
    durationMs: number;
    throughputPerSec: number;
}

function runBenchmark(iterations: number): BenchmarkResult {
    const start = performance.now();
    let sum = 0;
    
    for (let i = 0; i < iterations; i++) {
        sum += (i * 3) ^ (i & 0xFF);
    }

    const end = performance.now();
    const duration = end - start;
    
    return {
        operations: iterations,
        durationMs: Math.round(duration * 100) / 100,
        throughputPerSec: Math.round(iterations / (duration / 1000))
    };
}

console.log("🚀 Initializing YASYNX Benchmark Engine...");
const res = runBenchmark(500000);
console.log("📊 Results:", res);
console.log("⚡ Peak Throughput:", res.throughputPerSec.toLocaleString(), "ops/sec");`
    },
    {
        id: 'web-dom',
        title: 'Modern UI & Interactive Web App',
        desc: 'Interactive DOM component with dark glassmorphism and real-time state.',
        code: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            background: #09090b;
            color: #f4f4f5;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        .container {
            background: rgba(24, 24, 27, 0.8);
            border: 1px solid rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(16px);
            padding: 32px;
            border-radius: 24px;
            max-width: 420px;
            width: 100%;
            text-align: center;
            box-shadow: 0 20px 50px rgba(0,0,0,0.6);
        }
        .counter {
            font-size: 56px;
            font-weight: 900;
            color: #38bdf8;
            margin: 20px 0;
            font-variant-numeric: tabular-nums;
        }
        .btn-group { display: flex; gap: 12px; justify-content: center; }
        button {
            background: #2563eb;
            color: white;
            border: none;
            padding: 12px 24px;
            border-radius: 12px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
        }
        button:hover { background: #3b82f6; transform: translateY(-2px); }
        .tag {
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1px;
            color: #3b82f6;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <span class="tag">YASYNX Live DOM Component</span>
        <div class="counter" id="countDisplay">0</div>
        <div class="btn-group">
            <button onclick="change(1)">Increment +</button>
            <button onclick="change(-1)" style="background:#27272a;">Decrement -</button>
            <button onclick="reset()" style="background:#dc2626;">Reset</button>
        </div>
    </div>

    <script>
        let count = 0;
        function change(n) {
            count += n;
            document.getElementById('countDisplay').innerText = count;
        }
        function reset() {
            count = 0;
            document.getElementById('countDisplay').innerText = count;
        }
    </script>
</body>
</html>`
    },
    {
        id: 'bac-exam',
        title: 'منهج البكالوريا: مسائل وخوارزميات الامتحانات',
        desc: 'نماذج وتدريبات برمجية على الخوارزميات ومعالجة المصفوفات لطلاب البكالوريا.',
        code: `// 🎓 منهج البكالوريا // خوارزمية فرز وترتيب المصفوفات (Bubble Sort & Analysis)
function bubbleSort(arr) {
    let n = arr.length;
    let comparisons = 0;
    let swaps = 0;
    let a = [...arr];

    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            comparisons++;
            if (a[j] > a[j + 1]) {
                // تبديل القيمتين
                let temp = a[j];
                a[j] = a[j + 1];
                a[j + 1] = temp;
                swaps++;
            }
        }
    }

    return {
        original: arr,
        sorted: a,
        comparisons,
        swaps
    };
}

const testArray = [64, 34, 25, 12, 22, 11, 90];
console.log("📚 جاري تحليل مصفوفة البكالوريا:", testArray);
const result = bubbleSort(testArray);
console.log("✅ نتيجة الترتيب النهائي:", result.sorted);
console.log("📈 عدد المقارنات (Comparisons):", result.comparisons);
console.log("🔄 عدد عمليات التبديل (Swaps):", result.swaps);`
    }
];

export default function StudentCodeLabPage() {
    const [selectedProject, setSelectedProject] = useState(STARTER_PROJECTS[0]);
    const [code, setCode] = useState(STARTER_PROJECTS[0].code);
    const [output, setOutput] = useState<string[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [executionTime, setExecutionTime] = useState<number | null>(null);
    const [viewMode, setViewMode] = useState<'console' | 'preview'>('console');
    const [isHardwareKeyboard, setIsHardwareKeyboard] = useState(false);
    const [saved, setSaved] = useState(false);
    const [copied, setCopied] = useState(false);

    // Hardware Keyboard Auto Detection
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isHardwareKeyboard && (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab')) {
                setIsHardwareKeyboard(true);
            }

            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                runCode();
            }

            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                saveCode();
            }
        };

        if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
            setIsHardwareKeyboard(true);
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [code, selectedProject]);

    // Code Runner
    const runCode = () => {
        setIsRunning(true);
        setOutput([]);
        const startTime = performance.now();

        if (code.includes('<!DOCTYPE html>') || code.includes('<html')) {
            setViewMode('preview');
            setExecutionTime(Math.round((performance.now() - startTime) * 10) / 10);
            setIsRunning(false);
            return;
        }

        setViewMode('console');
        const logs: string[] = [];
        const customConsole = {
            log: (...args: any[]) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ')),
            error: (...args: any[]) => logs.push(`❌ [Error]: ${args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ')}`),
            warn: (...args: any[]) => logs.push(`⚠️ [Warn]: ${args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ')}`),
            info: (...args: any[]) => logs.push(`ℹ️ [Info]: ${args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ')}`),
        };

        try {
            const runner = new Function('console', code);
            runner(customConsole);
            if (logs.length === 0) logs.push('✅ Code executed with 0 console logs.');
        } catch (err: any) {
            logs.push(`🛑 Runtime Exception: ${err.message}`);
        }

        setExecutionTime(Math.round((performance.now() - startTime) * 10) / 10);
        setOutput(logs);
        setIsRunning(false);
    };

    const saveCode = () => {
        localStorage.setItem(`yasynx_codelab_${selectedProject.id}`, code);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-[#08080A] text-white p-4 sm:p-6 lg:p-8 flex flex-col font-sans" dir="ltr">
            
            {/* ─── Top Header ─── */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#2563EB] flex items-center justify-center text-white shadow-[0_0_25px_rgba(37,99,235,0.4)]">
                        <Terminal size={24} />
                    </div>
                    <div className="text-left">
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-black tracking-tight">YASYNX Cloud Code Lab</h1>
                            <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-[10px] font-bold text-blue-400">
                                v2.4 Pro
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">
                            Interactive Cloud IDE & Execution Environment for YASYNX Engineering Students.
                        </p>
                    </div>
                </div>

                {/* Hardware Keyboard Status & Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                    {isHardwareKeyboard ? (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                            <Keyboard size={14} />
                            <span>Pro Keyboard Active (Desktop Mode)</span>
                        </div>
                    ) : (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold">
                            <Smartphone size={14} />
                            <span>Touch Helper Enabled</span>
                        </div>
                    )}

                    <button
                        onClick={saveCode}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141416] hover:bg-[#1E1E22] border border-white/10 text-xs font-semibold transition-all hover:scale-105"
                    >
                        {saved ? <Check size={14} className="text-emerald-400" /> : <Save size={14} />}
                        <span>{saved ? 'Saved to Cloud' : 'Save (Ctrl+S)'}</span>
                    </button>

                    <button
                        onClick={handleCopy}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#141416] hover:bg-[#1E1E22] border border-white/10 text-xs font-semibold transition-all"
                    >
                        {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                        <span>{copied ? 'Copied!' : 'Copy'}</span>
                    </button>

                    <button
                        onClick={runCode}
                        disabled={isRunning}
                        className="flex items-center gap-2 px-6 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-500 text-white text-xs font-bold shadow-[0_0_20px_rgba(37,99,235,0.4)] transition-all hover:scale-105"
                    >
                        <Play size={14} fill="currentColor" />
                        <span>Run Code (Ctrl+Enter)</span>
                    </button>
                </div>
            </div>

            {/* ─── Templates Quick Switcher ─── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
                {STARTER_PROJECTS.map((proj) => (
                    <div
                        key={proj.id}
                        onClick={() => {
                            setSelectedProject(proj);
                            setCode(proj.code);
                        }}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all text-left ${
                            selectedProject.id === proj.id
                                ? 'bg-[#141418] border-[#2563EB] shadow-[0_0_20px_rgba(37,99,235,0.2)]'
                                : 'bg-[#0E0E12] border-white/10 hover:border-white/20 hover:bg-[#121216]'
                        }`}
                    >
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-white">{proj.title}</span>
                            {selectedProject.id === proj.id && (
                                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                            )}
                        </div>
                        <p className="text-[11px] text-gray-400 leading-relaxed line-clamp-2">
                            {proj.desc}
                        </p>
                    </div>
                ))}
            </div>

            {/* ─── Main IDE Workstation ─── */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[550px]">
                
                {/* Code Editor (Col 7) */}
                <div className="lg:col-span-7 flex flex-col rounded-2xl bg-[#0C0E12] border border-white/10 shadow-2xl overflow-hidden">
                    <div className="h-10 px-4 bg-[#12141A] border-b border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FileCode size={14} className="text-blue-400" />
                            <span className="text-xs font-mono font-bold text-gray-300">workspace.ts</span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-gray-400 font-mono">
                                {code.split('\n').length} lines
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-[10px] text-gray-500 font-mono">TypeScript / ESNext</span>
                        </div>
                    </div>

                    <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        spellCheck={false}
                        className="flex-1 w-full p-4 font-mono text-xs text-gray-100 bg-transparent resize-none outline-none leading-relaxed selection:bg-[#2563EB]/40 placeholder-gray-600 min-h-[380px]"
                        placeholder="Write your code here..."
                    />

                    {/* Touch Quick Bar */}
                    <div className="h-9 px-3 bg-[#0E1015] border-t border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
                        <span className="text-[10px] font-bold text-gray-500 uppercase">Snippets:</span>
                        {['{ }', '( )', '[ ]', '=>', ';', '=', 'const', 'let', 'return', 'console.log()', 'Tab'].map((token) => (
                            <button
                                key={token}
                                onClick={() => setCode(prev => prev + (token === 'Tab' ? '  ' : token === 'console.log()' ? 'console.log();' : token + ' '))}
                                className="px-2 py-1 rounded bg-white/5 hover:bg-white/15 text-[11px] font-mono text-gray-300 hover:text-white border border-white/5 transition-colors whitespace-nowrap"
                            >
                                {token}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Output Terminal / Live Web (Col 5) */}
                <div className="lg:col-span-5 flex flex-col rounded-2xl bg-[#08090C] border border-white/10 shadow-2xl overflow-hidden">
                    <div className="h-10 px-4 bg-[#0F1014] border-b border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setViewMode('console')}
                                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                                    viewMode === 'console' ? 'bg-[#2563EB] text-white' : 'text-gray-400 hover:text-white'
                                }`}
                            >
                                <Terminal size={12} />
                                <span>Output Console</span>
                            </button>
                            <button
                                onClick={() => setViewMode('preview')}
                                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                                    viewMode === 'preview' ? 'bg-[#2563EB] text-white' : 'text-gray-400 hover:text-white'
                                }`}
                            >
                                <Eye size={12} />
                                <span>Live Web Preview</span>
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            {executionTime !== null && (
                                <span className="text-xs text-emerald-400 font-mono">
                                    {executionTime}ms
                                </span>
                            )}
                            <button
                                onClick={() => setOutput([])}
                                className="p-1 text-gray-500 hover:text-gray-300 transition-colors"
                                title="Clear"
                            >
                                <Trash2 size={13} />
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto font-mono text-xs text-left min-h-[380px]">
                        {viewMode === 'preview' ? (
                            <iframe
                                srcDoc={code}
                                title="Live Web Preview"
                                sandbox="allow-scripts"
                                className="w-full h-full min-h-[380px] rounded-xl border border-white/10 bg-white"
                            />
                        ) : (
                            <div className="space-y-1.5">
                                {output.length === 0 ? (
                                    <div className="text-gray-500 text-center py-20 text-xs">
                                        Click <span className="text-white font-bold">"Run Code"</span> to see execution metrics and outputs.
                                    </div>
                                ) : (
                                    output.map((line, idx) => (
                                        <div 
                                            key={idx} 
                                            className={`py-0.5 whitespace-pre-wrap leading-relaxed ${
                                                line.startsWith('❌') || line.startsWith('🛑')
                                                    ? 'text-red-400 font-semibold'
                                                    : line.startsWith('⚠️')
                                                    ? 'text-amber-400'
                                                    : line.startsWith('✅')
                                                    ? 'text-emerald-400'
                                                    : 'text-gray-300'
                                            }`}
                                        >
                                            {line}
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>

            </div>

        </div>
    );
}
