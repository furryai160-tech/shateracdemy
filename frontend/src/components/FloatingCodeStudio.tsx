'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
    Terminal, 
    Play, 
    Maximize2, 
    Minimize2, 
    X, 
    Copy, 
    Check, 
    Trash2, 
    Keyboard, 
    Layers, 
    Eye, 
    Sliders, 
    Save, 
    Code2, 
    Sparkles, 
    RotateCcw,
    Smartphone,
    Monitor,
    Zap
} from 'lucide-react';

interface FloatingCodeStudioProps {
    courseId?: string;
    lessonId?: string;
    initialCode?: string;
    isOpenDefault?: boolean;
    onClose?: () => void;
}

const TEMPLATES: Record<string, { label: string; lang: string; defaultCode: string }> = {
    js: {
        label: 'JavaScript / TypeScript',
        lang: 'javascript',
        defaultCode: `// ⚡ YASYNX Code Lab // JavaScript & Algorithms
function solveChallenge(data) {
    console.log("🚀 Running system with input:", data);
    const squared = data.map(x => x * 2);
    return {
        original: data,
        result: squared,
        timestamp: new Date().toLocaleTimeString()
    };
}

const output = solveChallenge([10, 20, 30, 40]);
console.log("✅ Computation Complete:", output);`
    },
    web: {
        label: 'HTML / CSS / Live Web',
        lang: 'html',
        defaultCode: `<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            font-family: system-ui, sans-serif;
            background: #09090b;
            color: #f4f4f5;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
        }
        .card {
            background: #18181b;
            border: 1px solid #27272a;
            padding: 24px;
            border-radius: 16px;
            text-align: center;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        }
        .badge {
            background: #2563eb;
            color: white;
            padding: 4px 12px;
            border-radius: 999px;
            font-size: 12px;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="card">
        <span class="badge">YASYNX LAB</span>
        <h2>Live Web Preview</h2>
        <p>Interactive DOM rendering enabled!</p>
        <button onclick="alert('⚡ Interactive Component Worked!')" style="padding:8px 16px; background:#3b82f6; color:white; border:none; border-radius:8px; cursor:pointer; font-weight:bold;">Click Me</button>
    </div>
</body>
</html>`
    },
    algo: {
        label: 'Algorithms & Logic (البكالوريا / Systems)',
        lang: 'javascript',
        defaultCode: `// 🧠 Algorithm: Binary Search & Complexity Check
function binarySearch(arr, target) {
    let left = 0;
    let right = arr.length - 1;
    let iterations = 0;

    while (left <= right) {
        iterations++;
        const mid = Math.floor((left + right) / 2);
        if (arr[mid] === target) {
            return { index: mid, iterations, found: true };
        }
        if (arr[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }
    return { index: -1, iterations, found: false };
}

const numbers = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91, 105];
const search = binarySearch(numbers, 56);
console.log("🎯 Binary Search Result:", search);`
    }
};

export default function FloatingCodeStudio({
    courseId,
    lessonId,
    initialCode,
    isOpenDefault = false,
    onClose
}: FloatingCodeStudioProps) {
    const [isOpen, setIsOpen] = useState(isOpenDefault);
    const [isMinimized, setIsMinimized] = useState(false);
    const [isMaximized, setIsMaximized] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState('js');
    const [code, setCode] = useState(initialCode || TEMPLATES['js'].defaultCode);
    const [output, setOutput] = useState<string[]>([]);
    const [isRunning, setIsRunning] = useState(false);
    const [executionTime, setExecutionTime] = useState<number | null>(null);
    const [viewMode, setViewMode] = useState<'console' | 'preview'>('console');
    const [copied, setCopied] = useState(false);
    const [opacity, setOpacity] = useState(1);
    const [isHardwareKeyboard, setIsHardwareKeyboard] = useState(false);
    const [savedNotice, setSavedNotice] = useState(false);

    // Draggable position & size
    const [position, setPosition] = useState({ x: 40, y: 80 });
    const [size, setSize] = useState({ width: 580, height: 480 });
    const [isDragging, setIsDragging] = useState(false);
    const dragRef = useRef<{ startX: number; startY: number; posX: number; posY: number }>({ startX: 0, startY: 0, posX: 0, posY: 0 });
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Load saved code from LocalStorage
    useEffect(() => {
        const storageKey = `yasynx_ide_code_${courseId || 'general'}_${lessonId || 'default'}`;
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            setCode(saved);
        }
    }, [courseId, lessonId]);

    // Hardware Keyboard Detection Engine
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // If physical modifier keys or rapid desktop keys are pressed
            if (!isHardwareKeyboard && (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || e.key === 'Escape')) {
                setIsHardwareKeyboard(true);
            }

            // Global Shortcuts when IDE is open
            if (isOpen && !isMinimized) {
                // Ctrl+Enter or Cmd+Enter to Run
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    runCode();
                }
                // Ctrl+S or Cmd+S to Save
                if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                    e.preventDefault();
                    saveCode();
                }
                // Ctrl+K to clear console
                if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                    e.preventDefault();
                    setOutput([]);
                }
            }
        };

        // Pointer fine detection for mouse / physical keyboard combo
        if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
            setIsHardwareKeyboard(true);
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, isMinimized, code]);

    // Dragging Logic
    const handleMouseDown = (e: React.MouseEvent) => {
        if (isMaximized) return;
        setIsDragging(true);
        dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            posX: position.x,
            posY: position.y
        };
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;
            const dx = e.clientX - dragRef.current.startX;
            const dy = e.clientY - dragRef.current.startY;
            
            const newX = Math.max(10, Math.min(window.innerWidth - size.width - 10, dragRef.current.posX + dx));
            const newY = Math.max(10, Math.min(window.innerHeight - 80, dragRef.current.posY + dy));
            
            setPosition({ x: newX, y: newY });
        };

        const handleMouseUp = () => {
            setIsDragging(false);
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDragging, size]);

    // Execute Code in Browser Sandbox
    const runCode = () => {
        setIsRunning(true);
        setOutput([]);
        const startTime = performance.now();

        if (selectedTemplate === 'web') {
            setViewMode('preview');
            setExecutionTime(Math.round((performance.now() - startTime) * 10) / 10);
            setIsRunning(false);
            return;
        }

        setViewMode('console');
        const logs: string[] = [];

        // Intercept console.log, warn, error
        const customConsole = {
            log: (...args: any[]) => {
                logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' '));
            },
            error: (...args: any[]) => {
                logs.push(`❌ [Error]: ${args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ')}`);
            },
            warn: (...args: any[]) => {
                logs.push(`⚠️ [Warn]: ${args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ')}`);
            },
            info: (...args: any[]) => {
                logs.push(`ℹ️ [Info]: ${args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ')}`);
            }
        };

        try {
            // Sandboxed Safe Function Execution
            const runnableFunction = new Function('console', code);
            runnableFunction(customConsole);
            if (logs.length === 0) {
                logs.push('✅ Code executed successfully with no console output.');
            }
        } catch (err: any) {
            logs.push(`🛑 Runtime Error: ${err.message}`);
        }

        const endTime = performance.now();
        setExecutionTime(Math.round((endTime - startTime) * 10) / 10);
        setOutput(logs);
        setIsRunning(false);
    };

    // Save Code
    const saveCode = () => {
        const storageKey = `yasynx_ide_code_${courseId || 'general'}_${lessonId || 'default'}`;
        localStorage.setItem(storageKey, code);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2000);
    };

    // Insert Touch Key Helper
    const insertSnippet = (snippet: string) => {
        if (!textareaRef.current) return;
        const textarea = textareaRef.current;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const nextCode = code.substring(0, start) + snippet + code.substring(end);
        setCode(nextCode);
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + snippet.length, start + snippet.length);
        }, 10);
    };

    // Tab key support in textarea
    const handleKeyDownInTextarea = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const target = e.currentTarget;
            const start = target.selectionStart;
            const end = target.selectionEnd;
            const spaces = '  ';
            setCode(code.substring(0, start) + spaces + code.substring(end));
            setTimeout(() => {
                target.selectionStart = target.selectionEnd = start + spaces.length;
            }, 0);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 left-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#0E0E10] border border-blue-500/40 text-white shadow-[0_8px_30px_rgba(37,99,235,0.35)] hover:bg-[#18181C] hover:border-blue-500 hover:scale-105 transition-all duration-300 group"
                title="Open YASYNX Code Lab"
            >
                <div className="w-7 h-7 rounded-full bg-[#2563EB] flex items-center justify-center text-white shadow-xs group-hover:rotate-12 transition-transform">
                    <Terminal size={14} />
                </div>
                <div className="flex flex-col text-left">
                    <span className="text-xs font-bold tracking-wide flex items-center gap-1.5">
                        <span>Code Studio</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    </span>
                    <span className="text-[10px] text-gray-400">YASYNX IDE</span>
                </div>
            </button>
        );
    }

    if (isMinimized) {
        return (
            <div 
                className="fixed bottom-6 left-6 z-50 flex items-center gap-2 p-2 rounded-2xl bg-[#09090B] border border-blue-500/50 shadow-2xl text-white backdrop-blur-md cursor-pointer hover:border-blue-400 transition-all duration-200"
                onClick={() => setIsMinimized(false)}
            >
                <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center">
                    <Code2 size={16} />
                </div>
                <div className="px-2 text-left">
                    <span className="text-xs font-bold block">YASYNX Code Studio</span>
                    <span className="text-[10px] text-gray-400">Click to expand</span>
                </div>
                <button 
                    onClick={(e) => {
                        e.stopPropagation();
                        setIsMinimized(false);
                    }}
                    className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white"
                >
                    <Maximize2 size={13} />
                </button>
            </div>
        );
    }

    return (
        <div
            style={{
                position: 'fixed',
                top: isMaximized ? '0px' : `${position.y}px`,
                left: isMaximized ? '0px' : `${position.x}px`,
                width: isMaximized ? '100vw' : `${size.width}px`,
                height: isMaximized ? '100vh' : `${size.height}px`,
                opacity: opacity,
                zIndex: 9999
            }}
            className={`flex flex-col rounded-2xl bg-[#09090B]/95 backdrop-blur-xl border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.8)] overflow-hidden text-gray-200 transition-all duration-150 ${
                isMaximized ? 'rounded-none' : ''
            }`}
            dir="ltr"
        >
            {/* ─── Header (Draggable) ─── */}
            <div
                onMouseDown={handleMouseDown}
                className="h-11 px-4 bg-[#121215] border-b border-white/10 flex items-center justify-between cursor-move select-none"
            >
                {/* Title & Hardware Keyboard Badge */}
                <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full bg-[#EF4444] cursor-pointer hover:opacity-80" onClick={() => setIsOpen(false)} />
                    <div className="w-3 h-3 rounded-full bg-[#F59E0B] cursor-pointer hover:opacity-80" onClick={() => setIsMinimized(true)} />
                    <div className="w-3 h-3 rounded-full bg-[#10B981] cursor-pointer hover:opacity-80" onClick={() => setIsMaximized(!isMaximized)} />

                    <div className="h-4 w-[1px] bg-white/10 mx-1" />

                    <div className="flex items-center gap-1.5">
                        <Terminal size={14} className="text-[#3B82F6]" />
                        <span className="text-xs font-bold tracking-tight text-white">YASYNX Code Studio</span>
                    </div>

                    {isHardwareKeyboard ? (
                        <span className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-semibold text-emerald-400">
                            <Keyboard size={10} />
                            <span>Pro Keyboard Active</span>
                        </span>
                    ) : (
                        <span className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-[10px] font-semibold text-blue-400">
                            <Smartphone size={10} />
                            <span>Touch Mode</span>
                        </span>
                    )}

                    {savedNotice && (
                        <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 animate-pulse">
                            <Check size={11} /> Saved
                        </span>
                    )}
                </div>

                {/* Right Header Controls */}
                <div className="flex items-center gap-1.5" onMouseDown={(e) => e.stopPropagation()}>
                    {/* Template Selector */}
                    <select
                        value={selectedTemplate}
                        onChange={(e) => {
                            const val = e.target.value;
                            setSelectedTemplate(val);
                            setCode(TEMPLATES[val].defaultCode);
                        }}
                        className="bg-[#18181C] border border-white/10 text-white text-[11px] rounded-lg px-2 py-1 outline-none hover:border-blue-500 transition-colors"
                    >
                        {Object.entries(TEMPLATES).map(([key, t]) => (
                            <option key={key} value={key}>{t.label}</option>
                        ))}
                    </select>

                    {/* Opacity Control */}
                    <button
                        onClick={() => setOpacity(prev => prev === 1 ? 0.75 : prev === 0.75 ? 0.45 : 1)}
                        className="p-1.5 rounded-lg bg-[#18181C] hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                        title={`Opacity: ${Math.round(opacity * 100)}% (Click to toggle)`}
                    >
                        <Eye size={13} />
                    </button>

                    {/* Minimize */}
                    <button
                        onClick={() => setIsMinimized(true)}
                        className="p-1.5 rounded-lg bg-[#18181C] hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    >
                        <Minimize2 size={13} />
                    </button>

                    {/* Maximize */}
                    <button
                        onClick={() => setIsMaximized(!isMaximized)}
                        className="p-1.5 rounded-lg bg-[#18181C] hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                    >
                        <Maximize2 size={13} />
                    </button>

                    {/* Close */}
                    <button
                        onClick={() => {
                            setIsOpen(false);
                            if (onClose) onClose();
                        }}
                        className="p-1.5 rounded-lg bg-[#18181C] hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors"
                    >
                        <X size={13} />
                    </button>
                </div>
            </div>

            {/* ─── Main Editor & Terminal Body ─── */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                
                {/* Editor Column */}
                <div className="flex-1 flex flex-col border-r border-white/10 min-w-0 bg-[#0C0E12]">
                    {/* Editor Toolbar */}
                    <div className="h-9 px-3 bg-[#111318] border-b border-white/10 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono text-gray-400">workspace.ts</span>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/5 text-gray-400 font-mono">
                                {code.split('\n').length} lines
                            </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={saveCode}
                                className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#18181C] hover:bg-white/10 text-gray-300 hover:text-white text-[11px] font-medium transition-colors"
                                title="Save (Ctrl+S)"
                            >
                                <Save size={11} />
                                <span>Save</span>
                            </button>

                            <button
                                onClick={runCode}
                                disabled={isRunning}
                                className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#2563EB] hover:bg-blue-500 text-white text-[11px] font-bold shadow-xs transition-all hover:scale-105"
                                title="Run Code (Ctrl+Enter)"
                            >
                                <Play size={11} fill="currentColor" />
                                <span>Run</span>
                            </button>
                        </div>
                    </div>

                    {/* Textarea Code Input */}
                    <div className="relative flex-1 flex">
                        <textarea
                            ref={textareaRef}
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            onKeyDown={handleKeyDownInTextarea}
                            spellCheck={false}
                            className="w-full h-full p-3 font-mono text-xs text-gray-100 bg-transparent resize-none outline-none leading-relaxed selection:bg-[#2563EB]/40 placeholder-gray-600"
                            placeholder="Write your code here..."
                        />
                    </div>

                    {/* Touch Devices Quick Snippets Bar (When touch or mobile) */}
                    <div className="h-8 px-2 bg-[#0E1015] border-t border-white/5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold px-1">Quick:</span>
                        {['{ }', '( )', '[ ]', '=>', ';', '=', 'const', 'let', 'return', 'console.log()', 'Tab'].map((token) => (
                            <button
                                key={token}
                                onClick={() => insertSnippet(token === 'Tab' ? '  ' : token === 'console.log()' ? 'console.log()' : token + ' ')}
                                className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 text-[11px] font-mono text-gray-300 hover:text-white border border-white/5 transition-colors whitespace-nowrap"
                            >
                                {token}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Terminal / Live Preview Column */}
                <div className="w-full md:w-5/12 flex flex-col bg-[#08090C] min-w-[200px]">
                    {/* Terminal Header */}
                    <div className="h-9 px-3 bg-[#0F1014] border-b border-white/10 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setViewMode('console')}
                                className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                                    viewMode === 'console' ? 'bg-[#2563EB] text-white' : 'text-gray-400 hover:text-white'
                                }`}
                            >
                                <Terminal size={11} />
                                <span>Console</span>
                            </button>
                            <button
                                onClick={() => setViewMode('preview')}
                                className={`flex items-center gap-1 px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                                    viewMode === 'preview' ? 'bg-[#2563EB] text-white' : 'text-gray-400 hover:text-white'
                                }`}
                            >
                                <Eye size={11} />
                                <span>Live Web</span>
                            </button>
                        </div>

                        <div className="flex items-center gap-1">
                            {executionTime !== null && (
                                <span className="text-[10px] text-emerald-400 font-mono mr-1">
                                    {executionTime}ms
                                </span>
                            )}
                            <button
                                onClick={() => setOutput([])}
                                className="p-1 rounded text-gray-500 hover:text-gray-300 transition-colors"
                                title="Clear Console (Ctrl+K)"
                            >
                                <Trash2 size={11} />
                            </button>
                        </div>
                    </div>

                    {/* Output Content */}
                    <div className="flex-1 p-3 overflow-y-auto font-mono text-[11px] text-left">
                        {viewMode === 'preview' ? (
                            <iframe
                                srcDoc={code}
                                title="Live Web Preview"
                                sandbox="allow-scripts"
                                className="w-full h-full rounded border border-white/10 bg-white"
                            />
                        ) : (
                            <div className="space-y-1">
                                {output.length === 0 ? (
                                    <div className="text-gray-600 text-center py-10 text-xs">
                                        Press <span className="text-gray-400 font-bold">Run (Ctrl+Enter)</span> to execute your code.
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

            {/* ─── Footer Status Bar ─── */}
            <div className="h-6 px-3 bg-[#08080A] border-t border-white/10 flex items-center justify-between text-[10px] text-gray-400 select-none">
                <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 font-mono text-blue-400">
                        <Zap size={10} /> YASYNX Engine v2.4
                    </span>
                    <span>UTF-8</span>
                    <span>Spaces: 2</span>
                </div>

                <div className="flex items-center gap-3">
                    <span>Shortcuts: <kbd className="bg-white/10 px-1 rounded">Ctrl+Enter</kbd> Run · <kbd className="bg-white/10 px-1 rounded">Ctrl+S</kbd> Save</span>
                </div>
            </div>
        </div>
    );
}
