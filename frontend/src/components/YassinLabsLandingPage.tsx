'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Shield, Cpu, Code, Terminal, Smartphone, Sparkles, Zap, Award, Star,
    BookOpen, Users, Clock, PlayCircle, CheckCircle, ChevronLeft, ChevronRight,
    Send, MessageSquare, MapPin, Globe, ArrowUpRight, Lock, Eye, Download,
    Activity, Server, Database, Layers, Radio, HelpCircle, HardDrive, RefreshCw,
    AlertTriangle, ShieldAlert, Network, EyeOff, Key
} from 'lucide-react';

// ────────── Elite Projects Data ──────────
const PROJECTS = [
    {
        id: 'cyber-vault',
        title: 'CyberVault - Zero-Knowledge Cloud Storage',
        category: 'cybersecurity',
        tech: ['Rust', 'WebAssembly', 'AES-256-GCM', 'Next.js'],
        description: 'End-to-end encrypted cloud storage utilizing Rust-compiled WebAssembly to encrypt user files client-side. Zero user credentials or raw data are ever transmitted to the server.',
        challenge: 'Encrypting multi-gigabyte files efficiently in the browser main thread without blocking the UI rendering loop.',
        solution: 'Offloaded encryption calculations to Rust-compiled WebAssembly running in parallel background Web Workers, achieving over 1.8 GB/s encryption speed.',
        stats: { integrity: '100% SEC', speed: '< 1.5s/GB', score: 'Class-V' },
        glow: 'hover:shadow-[0_0_35px_rgba(255,107,0,0.2)]'
    },
    {
        id: 'neural-mesh',
        title: 'NeuralMesh - Secure AI Code Auditor',
        category: 'ai',
        tech: ['Python', 'PyTorch', 'FastAPI', 'gRPC', 'Docker'],
        description: 'On-premise AI assistant that parses private enterprise codebases to detect security vulnerabilities, logic bugs, and verify PCI-DSS/OWASP compliance.',
        challenge: 'Optimizing model inference time and resource usage to run on consumer-grade hardware without degrading auditing precision.',
        solution: 'Applied custom FP16 quantization and fine-tuned a Llama-3-8B model using QLoRA, slashing GPU memory consumption by 65% while maintaining 96.4% security audit accuracy.',
        stats: { accuracy: '96.4%', latency: '65ms', params: '8B Param' },
        glow: 'hover:shadow-[0_0_35px_rgba(255,140,66,0.2)]'
    },
    {
        id: 'secure-pay',
        title: 'SecurePay - PCI-DSS L1 Payment Gateway',
        category: 'web',
        tech: ['TypeScript', 'NestJS', 'PostgreSQL', 'Redis', 'Kafka'],
        description: 'Ultra-secure payment routing API featuring real-time fraud detection and dynamic tokenization, designed to handle thousands of concurrent transactions.',
        challenge: 'Ensuring sub-20ms transaction routing times while processing heavy machine learning rules to prevent fraud on the fly.',
        solution: 'Architected an asynchronous event-driven model using Kafka for data streaming and Redis cluster caching to perform microsecond checkups.',
        stats: { fraudDet: '99.92%', uptime: '99.99%', latency: '12ms' },
        glow: 'hover:shadow-[0_0_35px_rgba(255,107,0,0.2)]'
    },
    {
        id: 'shield-os',
        title: 'ShieldOS - Hardened AOSP Mobile OS',
        category: 'mobile',
        tech: ['Android (AOSP)', 'C++', 'Rust', 'Kernel Hardening'],
        description: 'Custom security-focused Android distribution built for secure corporate environments, featuring memory sandbox sandboxing and real-time USB firewalling.',
        challenge: 'Preventing physical data extraction attacks targeting the phone memory via cold-boot or malicious USB hardware.',
        solution: 'Modified AOSP kernel drivers to dynamically disable USB data channels when the screen is locked and encrypt RAM storage pages on system standby.',
        stats: { isolation: 'Sandboxed', kernel: 'v6.1 Hardened', entropy: 'Max' },
        glow: 'hover:shadow-[0_0_35px_rgba(255,140,66,0.2)]'
    }
];

// ────────── Academy Courses Data ──────────
const ACADEMY_COURSES = [
    {
        id: 'cyber-sec-expert',
        title: 'Elite Offensive Security & Penetration Testing Program',
        category: 'Cybersecurity',
        rating: 4.98,
        studentsCount: '1,890+',
        duration: '12 Weeks',
        lessonsCount: 64,
        difficulty: 'Advanced',
        price: '3,200 EGP',
        originalPrice: '6,400 EGP',
        thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800',
        progress: 88,
        skills: ['Pentesting', 'Reverse Engineering', 'Buffer Overflow', 'OWASP Top 10', 'Malware Analysis']
    },
    {
        id: 'ai-saas-dev',
        title: 'Secure AI Engineering & Enterprise SaaS Architecture',
        category: 'Artificial Intelligence',
        rating: 4.95,
        studentsCount: '1,120+',
        duration: '10 Weeks',
        lessonsCount: 45,
        difficulty: 'Intermediate-Advanced',
        price: '2,800 EGP',
        originalPrice: '5,600 EGP',
        thumbnail: '/ai-course-thumbnail.png',
        progress: 52,
        skills: ['LLMs API', 'Vector Databases', 'Fine-Tuning', 'PyTorch', 'RAG Architecture']
    },
    {
        id: 'fullstack-cyber-dev',
        title: 'Hardened Full-Stack & Secure Mobile Development',
        category: 'Software Engineering',
        rating: 4.99,
        studentsCount: '2,650+',
        duration: '16 Weeks',
        lessonsCount: 88,
        difficulty: 'Beginner to Advanced',
        price: '4,000 EGP',
        originalPrice: '8,000 EGP',
        thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&q=80&w=800',
        progress: 15,
        skills: ['Next.js React', 'React Native', 'Secure API Design', 'Docker & CI/CD', 'Linux Admin']
    }
];

// ────────── Technical Skills ──────────
const TECHNICAL_SKILLS = [
    { name: 'Cybersecurity & Offensive Pentesting', percentage: 99, level: 'Expert / OSCP Standard' },
    { name: 'Full-Stack Software Architecture', percentage: 97, level: 'Expert (Go, Rust, TS, Next.js)' },
    { name: 'AI Engineering & Secure Integrations', percentage: 94, level: 'Advanced (RAG, PyTorch, LLMs)' },
    { name: 'Mobile App Hardening & Security Audits', percentage: 92, level: 'Advanced (React Native, iOS, AOSP)' },
    { name: 'Cloud Infrastructure & SecOps Pipelines', percentage: 89, level: 'Advanced (Kubernetes, AWS, CI/CD)' }
];

// ────────── Testimonials ──────────
const TESTIMONIALS = [
    {
        name: 'Eng. Ahmed Khaled',
        role: 'SecOps Team Lead',
        company: 'Vodafone Egypt',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
        feedback: 'Studying under Yassin was a career-defining experience. The real-world hands-on labs and binary exploitation scenarios prepared me perfectly for high-level SecOps roles. Highly recommended.',
        rating: 5
    },
    {
        name: 'Sarah Abdelrahman',
        role: 'Senior Full-Stack Developer',
        company: 'Riada Solutions',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
        feedback: 'The Secure SaaS development course taught me how to write code with a security-first mindset. Building hardened APIs and deploying distributed systems in production was exactly what I needed.',
        rating: 5
    },
    {
        name: 'Dr. Youssef Sherif',
        role: 'Founder & CTO',
        company: 'MyClinic Platform',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100',
        feedback: 'We hired Yassin Labs to audit our telemedicine platform. They discovered critical authentication bypass vulnerabilities and resolved them efficiently. Exceptional security engineering standards.',
        rating: 5
    }
];

export default function YassinLabsLandingPage({ subdomain, tenant }: { subdomain: string; tenant: any }) {
    const [scrolled, setScrolled] = useState(false);
    const [portfolioFilter, setPortfolioFilter] = useState('all');
    const [selectedProject, setSelectedProject] = useState<any>(null);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [terminalInput, setTerminalInput] = useState('');
    const [terminalHistory, setTerminalHistory] = useState<string[]>([
        '╔════════════════════════════════════════════════════════════════╗',
        '║  YASSIN LABS SECURITY SHELL CORE v6.0.0                         ║',
        '║  TLS Tunnel Established Successfully                           ║',
        '║  Active Firewall Status: HARDENED & OPERATIONAL                ║',
        '║  Type "help" to display available diagnostic commands          ║',
        '╚════════════════════════════════════════════════════════════════╝'
    ]);
    const [systemMetrics, setSystemMetrics] = useState({
        cpu: 22,
        ram: 41,
        network: 156,
        threatLevel: 'SECURE',
        threatPercent: 1.2
    });
    const [chatMessages, setChatMessages] = useState<any[]>([
        { sender: 'system', text: "Hello! Welcome to Yassin Labs Intelligent Assistant. How can I help you today? Ask me about my Courses, Custom Tech Consulting, or Security Audits!" }
    ]);
    const [userChatMessage, setUserChatMessage] = useState('');
    const [isBotTyping, setIsBotTyping] = useState(false);
    const [activeTestimonial, setActiveTestimonial] = useState(0);

    // ─── Interactive Mouse HUD & 3D Tilt Coordinates ───
    const [mouseCoords, setMouseCoords] = useState({ x: 0, y: 0 });
    const [tilt, setTilt] = useState({ x: 0, y: 0 });
    const heroImageRef = useRef<HTMLDivElement>(null);
    const terminalEndRef = useRef<HTMLDivElement>(null);

    // ─── Simulated system metrics fluctuations ───
    useEffect(() => {
        const interval = setInterval(() => {
            setSystemMetrics(prev => {
                const nextCpu = Math.max(12, Math.min(88, prev.cpu + (Math.random() * 10 - 5)));
                const nextRam = Math.max(38, Math.min(68, prev.ram + (Math.random() * 2 - 1)));
                const nextNet = Math.max(80, Math.min(390, prev.network + (Math.random() * 30 - 15)));
                return {
                    cpu: Math.round(nextCpu),
                    ram: Math.round(nextRam),
                    network: Math.round(nextNet),
                    threatLevel: nextCpu > 80 ? 'WARNING' : 'SECURE',
                    threatPercent: nextCpu > 80 ? 12.4 : 1.2
                };
            });
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    // ─── Navbar scroll background ───
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 40);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // ─── Terminal auto-scroll ───
    useEffect(() => {
        terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [terminalHistory]);

    // ─── Interactive Canvas Particle System ───
    useEffect(() => {
        const canvas = document.getElementById('cyber-particles') as HTMLCanvasElement;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        let animationFrameId: number;
        let particles: Array<{ x: number; y: number; vx: number; vy: number; radius: number }> = [];
        
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles();
        };
        
        const initParticles = () => {
            particles = [];
            const count = Math.min(60, Math.floor(window.innerWidth / 20));
            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * canvas.width,
                    y: Math.random() * canvas.height,
                    vx: (Math.random() - 0.5) * 0.25,
                    vy: (Math.random() - 0.5) * 0.25,
                    radius: Math.random() * 1.5 + 0.3
                });
            }
        };
        
        const drawParticles = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = 'rgba(255, 107, 0, 0.25)';
            ctx.strokeStyle = 'rgba(255, 107, 0, 0.03)';
            
            particles.forEach((p, idx) => {
                p.x += p.vx;
                p.y += p.vy;
                
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
                
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                ctx.fill();
                
                // Draw connecting lines
                for (let j = idx + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
                    if (dist < 150) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.stroke();
                    }
                }
            });
            
            animationFrameId = requestAnimationFrame(drawParticles);
        };
        
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
        drawParticles();
        
        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, []);

    // ─── Mouse movements: HUD readout + 3D Tilt ───
    const handleHeroImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!heroImageRef.current) return;
        const rect = heroImageRef.current.getBoundingClientRect();
        
        // Track local coordinates
        const xCoord = Math.round(e.clientX - rect.left);
        const yCoord = Math.round(e.clientY - rect.top);
        setMouseCoords({ x: xCoord, y: yCoord });

        // Calculate 3D tilt
        const tiltX = ((e.clientX - rect.left) / rect.width - 0.5) * 12; // max tilt 6 deg
        const tiltY = ((rect.top + rect.height / 2) - e.clientY) / (rect.height / 2) * 12;
        setTilt({ x: tiltX, y: tiltY });
    };

    const handleHeroImageMouseLeave = () => {
        setTilt({ x: 0, y: 0 });
    };

    // ─── Terminal Command Processing ───
    const handleTerminalSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const cmd = terminalInput.trim().toLowerCase();
        if (!cmd) return;

        let response: string[] = [];

        switch (cmd) {
            case 'help':
                response = [
                    '  help             - Show list of available secure diagnostics commands.',
                    '  scan             - Execute high-level security pentesting scan.',
                    '  decrypt          - Attempt cryptographic SHA-256 decryption test.',
                    '  exploit          - Simulate exploitation vector check.',
                    '  status           - Fetch primary system core diagnostics metrics.',
                    '  clear            - Wipe shell screen output.'
                ];
                break;
            case 'scan':
                response = [
                    '[START] Scanning network interfaces for open ports...',
                    '[INFO] Port 80 (HTTP) -> Redirected/Closed.',
                    '[INFO] Port 443 (HTTPS) -> Open (TLS 1.3 Hardened).',
                    '[INFO] Port 22 (SSH) -> Filtered via Custom IP Firewall.',
                    '[AUDIT] Scanning SQLi, XSS, CSRF vectors: 0 bugs detected.',
                    '[SUCCESS] Integrity Check: 100% SECURE. Firewall online.'
                ];
                break;
            case 'decrypt':
                response = [
                    '[INIT] Parsing Cryptographic Hash: SHA-256 (0x8c6976e5b5...)',
                    '[COMPUTE] Deploying GPU cluster decryption routines...',
                    '[ANALYSIS] Complexity entropy score: High (AES-NI assisted).',
                    '[STATUS] Hash decrypted successfully.',
                    '[RESULT] Decoded string: "YASSIN_SECURITY_ELITE_2026"'
                ];
                break;
            case 'exploit':
                response = [
                    '[RUN] Simulating ethical exploit simulation against sandbox container...',
                    '[EXPLOIT] Attempting buffer overflow payload injection: BLOCK.',
                    '[EXPLOIT] Attempting remote code execution: BLOCK (Sandboxed).',
                    '[SECURITY] Host Intrusion Detection System triggered.',
                    '[BLOCKED] Attack vector terminated and IP logged.'
                ];
                break;
            case 'status':
                response = [
                    `Host Node: yaseenlabs.alshateracademy.com`,
                    `TLS standard: Version 1.3 / ECDHE-RSA-AES256-GCM-SHA384`,
                    `CPU Utilization: ${systemMetrics.cpu}% | RAM Consumption: ${systemMetrics.ram}%`,
                    `Secure Data Streams: 45 Active encrypted SSH tunnels.`,
                    `Cyber Firewall Mode: Deep Packet Inspection Active.`
                ];
                break;
            case 'clear':
                setTerminalHistory([]);
                setTerminalInput('');
                return;
            default:
                response = [
                    `Command not found: "${cmd}". Type "help" for a list of valid commands.`
                ];
        }

        setTerminalHistory(prev => [...prev, `yassin@labs:~$ ${terminalInput}`, ...response]);
        setTerminalInput('');
    };

    // ─── Chatbot Intelligent Response ───
    const handleChatSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const msg = userChatMessage.trim();
        if (!msg) return;

        setChatMessages(prev => [...prev, { sender: 'user', text: msg }]);
        setUserChatMessage('');
        setIsBotTyping(true);

        setTimeout(() => {
            let replyText = "Thank you for reaching out! Yassin and our tech team offer comprehensive cybersecurity audits, full-stack Next.js web systems, and hardened iOS/Android application development. Leave your contact info and we will schedule a consultation call with you.";
            
            const lowerMsg = msg.toLowerCase();
            if (lowerMsg.includes('course') || lowerMsg.includes('price') || lowerMsg.includes('academy') || lowerMsg.includes('learn') || lowerMsg.includes('price')) {
                replyText = "We offer 3 elite programs: 1) Offensive Security & Hacking (3,200 EGP), 2) Secure AI SaaS Architecture (2,800 EGP), and 3) Full-Stack Web & Mobile Hardening (4,000 EGP). Click 'Enroll Now' on the courses cards below to get started!";
            } else if (lowerMsg.includes('project') || lowerMsg.includes('dev') || lowerMsg.includes('consult') || lowerMsg.includes('hack') || lowerMsg.includes('security')) {
                replyText = "For custom enterprise consulting, security penetration testing, code auditing, or AI integrations: Please fill out the contact form below or leave your email/phone number here, and Yassin will contact you directly within 12 hours.";
            }

            setChatMessages(prev => [...prev, { sender: 'bot', text: replyText }]);
            setIsBotTyping(false);
        }, 1000);
    };

    // ─── Filtering Projects ───
    const filteredProjects = portfolioFilter === 'all'
        ? PROJECTS
        : PROJECTS.filter(p => p.category === portfolioFilter);

    const nextTestimonial = () => {
        setActiveTestimonial(prev => (prev + 1) % TESTIMONIALS.length);
    };

    const prevTestimonial = () => {
        setActiveTestimonial(prev => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
    };

    return (
        <div className="min-h-screen bg-[#080808] text-white selection:bg-[#FF6B00]/40 overflow-x-hidden font-sans relative" dir="ltr">
            
            {/* ─── Particle Grid Backdrop ─── */}
            <canvas id="cyber-particles" className="absolute inset-0 w-full h-full pointer-events-none z-0" />

            {/* Glowing Accent Orbs */}
            <div className="absolute top-[5%] left-[5%] w-[400px] h-[400px] rounded-full bg-[#FF6B00]/5 blur-[140px] mix-blend-screen pointer-events-none z-0" />
            <div className="absolute top-[35%] right-[5%] w-[500px] h-[500px] rounded-full bg-[#FF7A1A]/4 blur-[160px] mix-blend-screen pointer-events-none z-0" />
            <div className="absolute bottom-[15%] left-[10%] w-[450px] h-[450px] rounded-full bg-[#FF8C42]/5 blur-[130px] mix-blend-screen pointer-events-none z-0" />

            {/* ─── Premium Glassmorphism Navigation Bar ─── */}
            <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-[#080808]/75 backdrop-blur-xl border-b border-white/5 py-4' : 'bg-transparent py-6'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                    
                    {/* Brand Logo */}
                    <div className="flex items-center gap-3">
                        <div className="relative group">
                            <div className="absolute -inset-1 bg-linear-to-r from-[#FF6B00] to-[#FF8C42] rounded-xl blur opacity-60 group-hover:opacity-100 transition duration-500"></div>
                            <div className="relative w-11 h-11 rounded-xl bg-[#111111] flex items-center justify-center border border-white/10 text-[#FF6B00] font-black text-xl tracking-tight">
                                YL
                            </div>
                        </div>
                        <div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-linear-to-r from-white to-gray-400">YASSIN LABS</span>
                            <span className="block text-[9px] text-[#FF6B00] font-black tracking-widest uppercase">Security & Tech Academy</span>
                        </div>
                    </div>

                    {/* Desktop Navigation Links */}
                    <div className="hidden lg:flex items-center gap-8 bg-white/5 border border-white/10 px-8 py-2.5 rounded-full backdrop-blur-md">
                        <a href="#about" className="text-sm font-medium text-gray-300 hover:text-[#FF8C42] transition-colors relative group">
                            About
                            <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-[#FF6B00] transition-all group-hover:w-full" />
                        </a>
                        <a href="#services" className="text-sm font-medium text-gray-300 hover:text-[#FF8C42] transition-colors relative group">
                            Services
                            <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-[#FF6B00] transition-all group-hover:w-full" />
                        </a>
                        <a href="#portfolio" className="text-sm font-medium text-gray-300 hover:text-[#FF8C42] transition-colors relative group">
                            Projects
                            <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-[#FF6B00] transition-all group-hover:w-full" />
                        </a>
                        <a href="#academy" className="text-sm font-medium text-gray-300 hover:text-[#FF8C42] transition-colors relative group">
                            Academy
                            <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-[#FF6B00] transition-all group-hover:w-full" />
                        </a>
                        <a href="#lab" className="text-sm font-medium text-gray-300 hover:text-[#FF8C42] transition-colors relative group">
                            Cyber Lab
                            <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-[#FF6B00] transition-all group-hover:w-full" />
                        </a>
                        <a href="#contact" className="text-sm font-medium text-gray-300 hover:text-[#FF8C42] transition-colors relative group">
                            Contact
                            <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-[#FF6B00] transition-all group-hover:w-full" />
                        </a>
                    </div>

                    {/* Actions and Mobile Menu Button */}
                    <div className="flex items-center gap-4">
                        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-[#111111] border border-white/5 rounded-lg">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono">SYS_CORE: ENCRYPTED</span>
                        </div>
                        
                        <Link href="/login" className="hidden sm:inline-block text-gray-300 hover:text-white text-sm font-bold px-4 py-2 hover:bg-white/5 rounded-lg transition-colors">
                            Sign In
                        </Link>
                        
                        <Link href={`/register/student?subdomain=${subdomain}`} className="relative group overflow-hidden rounded-xl px-5 py-2.5 bg-[#FF6B00] text-white font-bold transition-all shadow-[0_0_20px_rgba(255,107,0,0.3)] hover:shadow-[0_0_30px_rgba(255,107,0,0.5)]">
                            <span className="relative z-10 flex items-center gap-1.5 text-sm">Join Academy <ChevronRight size={16} /></span>
                            <div className="absolute inset-0 bg-white/20 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
                        </Link>

                        {/* Hamburger menu for small devices */}
                        <button 
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="lg:hidden w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex flex-col justify-center items-center gap-1.5 text-white"
                        >
                            <span className={`w-5 h-0.5 bg-white transition-all ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
                            <span className={`w-5 h-0.5 bg-white transition-all ${mobileMenuOpen ? 'opacity-0' : ''}`} />
                            <span className={`w-5 h-0.5 bg-white transition-all ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Mobile Drawer */}
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <motion.div 
                            initial={{ opacity: 0, y: -20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="lg:hidden absolute top-20 left-4 right-4 bg-[#0c0c0c] border border-white/10 rounded-3xl p-6 shadow-2xl backdrop-blur-xl z-50"
                        >
                            <div className="flex flex-col gap-4 text-center">
                                <a href="#about" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-white py-2 border-b border-white/5">About</a>
                                <a href="#services" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-white py-2 border-b border-white/5">Services</a>
                                <a href="#portfolio" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-white py-2 border-b border-white/5">Projects</a>
                                <a href="#academy" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-white py-2 border-b border-white/5">Academy</a>
                                <a href="#lab" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-white py-2 border-b border-white/5">Cyber Lab</a>
                                <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="text-gray-300 hover:text-white py-2">Contact</a>
                                <div className="pt-4 border-t border-white/5 flex flex-col gap-2">
                                    <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="py-2.5 rounded-xl border border-white/10 text-gray-300 text-sm font-bold">Sign In</Link>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </nav>

            {/* ─── 1. Hero Section ─── */}
            <header className="relative min-h-screen pt-32 lg:pt-48 flex items-center overflow-hidden z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                    <div className="grid lg:grid-cols-12 gap-16 items-center">
                        
                        {/* Copywriting Column */}
                        <div className="lg:col-span-7 text-left">
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.6 }}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FF6B00]/10 border border-[#FF6B00]/30 text-[#FF8C42] font-black text-xs mb-8 tracking-wider uppercase"
                            >
                                <Shield size={14} className="animate-pulse" />
                                Hardened Software Architecture & Offensive Security
                            </motion.div>

                            <motion.h1 
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.1 }}
                                className="text-4xl sm:text-5xl lg:text-7xl font-black text-white leading-[1.25] tracking-tight mb-8"
                            >
                                Securing the Future <br/>
                                <span className="text-transparent bg-clip-text bg-linear-to-r from-[#FF6B00] via-[#FF8C42] to-[#FF7A1A] drop-shadow-[0_0_20px_rgba(255,107,0,0.25)]">
                                    Through Code, AI & Cybersecurity
                                </span>
                            </motion.h1>

                            <motion.p 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className="text-lg sm:text-xl text-gray-400 mb-10 leading-relaxed font-medium max-w-2xl"
                            >
                                Elite tech academy and custom offensive engineering solutions led by cybersecurity architect **Yassin**. Learn to build robust distributed systems, conduct reverse engineering, and implement secure LLM pipelines.
                            </motion.p>

                            <motion.div 
                                initial={{ opacity: 0, y: 25 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.3 }}
                                className="flex flex-wrap gap-5"
                            >
                                <a href="#academy" className="relative group px-8 py-4 bg-[#FF6B00] text-white font-black text-lg rounded-2xl transition-all hover:scale-105 shadow-[0_0_30px_rgba(255,107,0,0.4)] overflow-hidden">
                                    <span className="relative z-10 flex items-center justify-center gap-2">Explore Academy <BookOpen size={20} /></span>
                                    <div className="absolute inset-0 bg-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out"></div>
                                </a>
                                <a href="#portfolio" className="px-8 py-4 bg-[#111111]/80 backdrop-blur-md border border-white/10 hover:border-[#FF6B00]/40 text-white font-bold text-lg rounded-2xl hover:bg-[#111111] transition-all flex items-center justify-center gap-2">
                                    View Projects <Code size={20} className="text-gray-400" />
                                </a>
                            </motion.div>

                            {/* Stat badging */}
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="grid grid-cols-3 gap-6 mt-16 pt-8 border-t border-white/5 max-w-lg"
                            >
                                <div>
                                    <h4 className="text-3xl font-black text-white">10K+</h4>
                                    <p className="text-xs text-gray-500 font-bold mt-1 uppercase tracking-wider">Students Trained</p>
                                </div>
                                <div className="border-l border-white/5 pl-6">
                                    <h4 className="text-3xl font-black text-white">99.9%</h4>
                                    <p className="text-xs text-gray-500 font-bold mt-1 uppercase tracking-wider">Success Rate</p>
                                </div>
                                <div className="border-l border-white/5 pl-6">
                                    <h4 className="text-3xl font-black text-white">50+</h4>
                                    <p className="text-xs text-gray-500 font-bold mt-1 uppercase tracking-wider">Hardened Systems</p>
                                </div>
                            </motion.div>
                        </div>

                        {/* Visual Column: Sleek 3D HUD Image Frame */}
                        <div className="lg:col-span-5 relative flex justify-center items-center">
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.93 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 1.2, ease: "easeOut" }}
                                style={{
                                    transform: `perspective(1000px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
                                    transition: 'transform 0.1s ease-out'
                                }}
                                className="relative w-full max-w-[420px] aspect-4/5 p-1"
                            >
                                {/* Soft glow backdrop */}
                                <div className="absolute inset-0 bg-linear-to-br from-[#FF6B00] via-[#FF8C42] to-transparent opacity-15 rounded-[2.5rem] blur-2xl animate-pulse" />
                                
                                <div className="relative h-full bg-[#0a0a0af2] border border-white/10 rounded-[2.4rem] overflow-hidden p-6 flex flex-col justify-between shadow-2xl">
                                    
                                    {/* HUD Header */}
                                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-white/5">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 rounded-full bg-red-500" />
                                            <div className="w-3 h-3 rounded-full bg-yellow-500" />
                                            <div className="w-3 h-3 rounded-full bg-green-500" />
                                        </div>
                                        <div className="text-[10px] text-gray-500 font-black tracking-widest uppercase font-mono">SECURECORE HUD v6.0</div>
                                    </div>

                                    {/* Hardened developer photo framework */}
                                    <div 
                                        ref={heroImageRef}
                                        onMouseMove={handleHeroImageMouseMove}
                                        onMouseLeave={handleHeroImageMouseLeave}
                                        className="relative w-full aspect-square bg-[#0c0c0c] rounded-3xl border border-white/5 flex items-center justify-center overflow-hidden my-4 group/avatar cursor-crosshair shadow-[0_0_35px_rgba(255,107,0,0.03)]"
                                    >
                                        {/* Grid grid lines behind image */}
                                        <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]" />
                                        
                                        <div className="absolute w-[140%] h-[140%] rounded-full border border-[#FF6B00]/5 flex items-center justify-center pointer-events-none">
                                            <div className="w-[80%] h-[80%] rounded-full border border-white/5 flex items-center justify-center">
                                                <div className="w-[60%] h-[60%] rounded-full border border-white/5" />
                                            </div>
                                        </div>

                                        {/* Developer Image */}
                                        <img 
                                            src="/yassin-developer.png" 
                                            alt="Yassin - Tech Architect" 
                                            className="w-full h-full object-cover object-center relative z-10 transition-transform duration-700 group-hover/avatar:scale-105"
                                        />

                                        {/* Bottom blend overlay */}
                                        <div className="absolute inset-0 bg-linear-to-t from-[#0a0a0a] via-transparent to-[#0a0a0a]/50 z-20 pointer-events-none" />

                                        {/* Cybersecurity scanning laser */}
                                        <motion.div 
                                            animate={{ top: ['0%', '100%', '0%'] }}
                                            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                                            className="absolute left-0 right-0 h-[2px] bg-linear-to-r from-transparent via-[#FF6B00]/60 to-transparent shadow-[0_0_10px_#FF6B00] z-30 pointer-events-none" 
                                        />

                                        {/* Cybernetic Tech Corners */}
                                        <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-[#FF6B00]/70 z-30 pointer-events-none" />
                                        <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-[#FF6B00]/70 z-30 pointer-events-none" />
                                        <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-[#FF6B00]/70 z-30 pointer-events-none" />
                                        <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-[#FF6B00]/70 z-30 pointer-events-none" />

                                        {/* HUD Dynamic badging */}
                                        <div className="absolute top-5 left-5 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-[#FF6B00]/30 text-[9px] text-gray-300 font-mono font-bold z-30 pointer-events-none flex items-center gap-1.5 shadow-md">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] animate-ping" />
                                            <span>THREAT_LEVEL: 0%</span>
                                        </div>

                                        <div className="absolute top-5 right-5 bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10 text-[8px] text-gray-400 font-mono z-30 pointer-events-none shadow-md">
                                            ZONE: CLOUD_SEC
                                        </div>

                                        {/* Interactive mouse coordinates overlay */}
                                        <div className="absolute top-1/3 right-5 bg-black/90 backdrop-blur-md p-2 rounded-lg border border-[#FF6B00]/30 text-[8px] text-[#FF8C42] font-mono z-30 pointer-events-none shadow-md hidden group-hover/avatar:block">
                                            <div>X_READ: {mouseCoords.x}px</div>
                                            <div className="mt-1">Y_READ: {mouseCoords.y}px</div>
                                            <div className="mt-1 text-emerald-400 font-bold">STATUS: OK</div>
                                        </div>

                                        {/* Live diagnostics indicator */}
                                        <div className="absolute bottom-5 left-5 bg-black/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#FF6B00]/30 text-[9px] text-[#FF8C42] font-mono font-bold flex items-center gap-1.5 z-30 shadow-lg">
                                            <Cpu size={12} className="text-[#FF6B00] animate-spin" style={{ animationDuration: '4s' }} />
                                            <span>SHIELD: INTENT</span>
                                        </div>

                                        <div className="absolute bottom-5 right-5 bg-black/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/5 text-[9px] text-gray-400 font-mono z-30 shadow-lg">
                                            RSA-4096
                                        </div>
                                    </div>

                                    {/* Brief identity description card */}
                                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4 mt-4 relative z-20">
                                        <div className="w-12 h-12 bg-linear-to-tr from-[#FF6B00] to-[#FF8C42] rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-[#FF6B00]/25">
                                            Y
                                        </div>
                                        <div className="text-left">
                                            <h4 className="text-white font-bold text-sm">Yassin</h4>
                                            <p className="text-gray-400 text-xs mt-0.5">Offensive Security & Software Architect</p>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </header>

            {/* ─── 2. About / Core Capabilities Section ─── */}
            <section id="about" className="relative py-32 border-t border-white/5 bg-[#0a0a0a]/30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-12 gap-16 items-center">
                        
                        <div className="lg:col-span-6 text-left">
                            <span className="text-[#FF8C42] text-xs font-black tracking-widest uppercase bg-[#FF6B00]/10 border border-[#FF6B00]/20 px-4 py-1.5 rounded-full">
                                Core Capabilities
                            </span>
                            <h2 className="text-3xl sm:text-5xl font-black text-white mt-6 mb-8 leading-tight">
                                Bridging the Gap Between Code Execution & Penetration Testing
                            </h2>
                            <p className="text-gray-400 text-base leading-relaxed mb-8">
                                My name is **Yassin**, a technical advisor specializing in secure software engineering and advanced ethical hacking. I founded Yassin Labs to build high-grade applications and teach the next generation of engineers the tactics necessary to secure systems in modern threat climates.
                            </p>
                            
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                        <CheckCircle size={14} />
                                    </div>
                                    <span className="text-sm font-semibold text-gray-300">OSCP, CEH Security standards compliance</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                        <CheckCircle size={14} />
                                    </div>
                                    <span className="text-sm font-semibold text-gray-300">Clean, concurrent architectures using Rust, Go, NestJS</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                        <CheckCircle size={14} />
                                    </div>
                                    <span className="text-sm font-semibold text-gray-300">Robust local AI RAG systems & secure pipeline deployment</span>
                                </div>
                            </div>
                        </div>

                        {/* Interactive Skills Metrics Column */}
                        <div className="lg:col-span-6 bg-[#111111] border border-white/5 rounded-3xl p-8 shadow-xl">
                            <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-2.5">
                                <Award size={22} className="text-[#FF6B00]" />
                                Technical Diagnostics Matrix
                            </h3>
                            
                            <div className="space-y-6">
                                {TECHNICAL_SKILLS.map((skill, index) => (
                                    <div key={index} className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-300 font-bold">{skill.name}</span>
                                            <span className="text-[#FF8C42] font-mono font-bold">{skill.percentage}%</span>
                                        </div>
                                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                whileInView={{ width: `${skill.percentage}%` }}
                                                viewport={{ once: true }}
                                                transition={{ duration: 1.2, delay: index * 0.1 }}
                                                className="h-full bg-linear-to-r from-[#FF6B00] to-[#FF8C42] rounded-full"
                                            />
                                        </div>
                                        <span className="block text-[10px] text-gray-500 font-mono">{skill.level}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* ─── 3. Services / Specializations Section ─── */}
            <section id="services" className="relative py-32 border-t border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    
                    <div className="text-center mb-24">
                        <span className="text-[#FF8C42] text-xs font-black tracking-widest uppercase bg-[#FF6B00]/10 border border-[#FF6B00]/20 px-4 py-1.5 rounded-full">
                            Specializations
                        </span>
                        <h2 className="text-3xl sm:text-5xl font-black text-white mt-6 mb-4">
                            Hardened Technical Services
                        </h2>
                        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                            Constructing bulletproof architectures and breaking systems defensively to ensure maximum data privacy.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        
                        {/* Service 1 */}
                        <div className="group bg-[#111111] border border-white/5 p-8 rounded-3xl hover:border-[#FF6B00] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_35px_rgba(255,107,0,0.15)] relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-linear-to-bl from-[#FF6B00]/5 to-transparent rounded-bl-3xl pointer-events-none" />
                            <div className="w-14 h-14 bg-[#FF6B00]/10 border border-[#FF6B00]/20 rounded-2xl flex items-center justify-center text-[#FF8C42] mb-6 group-hover:scale-110 transition-transform">
                                <Code size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Secure Web Architecture</h3>
                            <p className="text-gray-400 text-sm leading-relaxed mb-6">
                                Crafting enterprise web platforms using Next.js, Go, or Rust. Integrating low-latency database queries with rigid backend validations.
                            </p>
                            <div className="h-6 overflow-hidden relative">
                                <div className="text-[11px] text-[#FF8C42] font-black tracking-widest uppercase transition-all duration-300 group-hover:-translate-y-6">NEXTJS • GO • RUST • POSTGRES</div>
                                <div className="text-[11px] text-emerald-400 font-mono font-bold absolute top-6 left-0 transition-all duration-300 group-hover:-translate-y-6">STATUS: PRODUCTION READY</div>
                            </div>
                        </div>

                        {/* Service 2 */}
                        <div className="group bg-[#111111] border border-white/5 p-8 rounded-3xl hover:border-[#FF6B00] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_35px_rgba(255,107,0,0.15)] relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-linear-to-bl from-[#FF6B00]/5 to-transparent rounded-bl-3xl pointer-events-none" />
                            <div className="w-14 h-14 bg-[#FF6B00]/10 border border-[#FF6B00]/20 rounded-2xl flex items-center justify-center text-[#FF8C42] mb-6 group-hover:scale-110 transition-transform">
                                <Smartphone size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Mobile App Hardening</h3>
                            <p className="text-gray-400 text-sm leading-relaxed mb-6">
                                Custom hybrid development with React Native and native Android/iOS security modules to prevent unauthorized disassembly or runtime manipulation.
                            </p>
                            <div className="h-6 overflow-hidden relative">
                                <div className="text-[11px] text-[#FF8C42] font-black tracking-widest uppercase transition-all duration-300 group-hover:-translate-y-6">EXPO • OBFUSCATION • SSL PINNING</div>
                                <div className="text-[11px] text-emerald-400 font-mono font-bold absolute top-6 left-0 transition-all duration-300 group-hover:-translate-y-6">STATUS: COMPLIANCE ACTIVE</div>
                            </div>
                        </div>

                        {/* Service 3 */}
                        <div className="group bg-[#111111] border border-white/5 p-8 rounded-3xl hover:border-[#FF6B00] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_35px_rgba(255,107,0,0.15)] relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-linear-to-bl from-[#FF6B00]/5 to-transparent rounded-bl-3xl pointer-events-none" />
                            <div className="w-14 h-14 bg-[#FF6B00]/10 border border-[#FF6B00]/20 rounded-2xl flex items-center justify-center text-[#FF8C42] mb-6 group-hover:scale-110 transition-transform">
                                <Shield size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Offensive Security & Pentesting</h3>
                            <p className="text-gray-400 text-sm leading-relaxed mb-6">
                                Rigorous gray-box and black-box penetration tests on your infrastructure, cloud environments, and codebases to locate zero-day vulnerabilities.
                            </p>
                            <div className="h-6 overflow-hidden relative">
                                <div className="text-[11px] text-[#FF8C42] font-black tracking-widest uppercase transition-all duration-300 group-hover:-translate-y-6">OWASP AUDITS • EXPLOITATION • REPORTING</div>
                                <div className="text-[11px] text-emerald-400 font-mono font-bold absolute top-6 left-0 transition-all duration-300 group-hover:-translate-y-6">STATUS: FULL DEFENSE ENGAGED</div>
                            </div>
                        </div>

                        {/* Service 4 */}
                        <div className="group bg-[#111111] border border-white/5 p-8 rounded-3xl hover:border-[#FF6B00] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_35px_rgba(255,107,0,0.15)] relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-linear-to-bl from-[#FF6B00]/5 to-transparent rounded-bl-3xl pointer-events-none" />
                            <div className="w-14 h-14 bg-[#FF6B00]/10 border border-[#FF6B00]/20 rounded-2xl flex items-center justify-center text-[#FF8C42] mb-6 group-hover:scale-110 transition-transform">
                                <Cpu size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">AI & Secure LLM Integrations</h3>
                            <p className="text-gray-400 text-sm leading-relaxed mb-6">
                                Safe deployment of Large Language Models (LLMs), structuring vector indexes (RAG), and defending models against prompt injection.
                            </p>
                            <div className="h-6 overflow-hidden relative">
                                <div className="text-[11px] text-[#FF8C42] font-black tracking-widest uppercase transition-all duration-300 group-hover:-translate-y-6">PYTORCH • VECTOR DB • PROMPT DEFENSE</div>
                                <div className="text-[11px] text-emerald-400 font-mono font-bold absolute top-6 left-0 transition-all duration-300 group-hover:-translate-y-6">STATUS: MODERATION PIPELINES</div>
                            </div>
                        </div>

                        {/* Service 5 */}
                        <div className="group bg-[#111111] border border-white/5 p-8 rounded-3xl hover:border-[#FF6B00] transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_35px_rgba(255,107,0,0.15)] relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-linear-to-bl from-[#FF6B00]/5 to-transparent rounded-bl-3xl pointer-events-none" />
                            <div className="w-14 h-14 bg-[#FF6B00]/10 border border-[#FF6B00]/20 rounded-2xl flex items-center justify-center text-[#FF8C42] mb-6 group-hover:scale-110 transition-transform">
                                <Sparkles size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-3">Interactive UI/UX Design</h3>
                            <p className="text-gray-400 text-sm leading-relaxed mb-6">
                                Crafting minimalist, highly intuitive interfaces using Figma and Framer Motion, adhering to Vercel/Linear-grade design aesthetics.
                            </p>
                            <div className="h-6 overflow-hidden relative">
                                <div className="text-[11px] text-[#FF8C42] font-black tracking-widest uppercase transition-all duration-300 group-hover:-translate-y-6">FIGMA • FRAMER MOTION • CSS GRID</div>
                                <div className="text-[11px] text-emerald-400 font-mono font-bold absolute top-6 left-0 transition-all duration-300 group-hover:-translate-y-6">STATUS: PIXEL PERFECT</div>
                            </div>
                        </div>

                        {/* Service 6: CTA Card */}
                        <div className="group bg-[#FF6B00]/5 border border-[#FF6B00]/20 p-8 rounded-3xl flex flex-col justify-between relative overflow-hidden">
                            <div>
                                <div className="w-12 h-12 rounded-xl bg-[#FF6B00]/15 flex items-center justify-center text-[#FF8C42] mb-6">
                                    <Zap size={24} className="animate-bounce" />
                                </div>
                                <h3 className="text-lg font-bold text-white mb-2">Need a custom technical build?</h3>
                                <p className="text-gray-400 text-xs leading-relaxed">
                                    Let\'s collaborate on securing your infrastructure, designing your API integrations, or auditing system security from day zero.
                                </p>
                            </div>
                            <a href="#contact" className="mt-8 inline-flex items-center gap-2 text-sm text-[#FF8C42] font-bold hover:text-white transition-colors">
                                Book Free Consultation <ChevronRight size={16} />
                            </a>
                        </div>

                    </div>
                </div>
            </section>

            {/* ─── 4. Portfolio Section ─── */}
            <section id="portfolio" className="relative py-32 border-t border-white/5 bg-[#0a0a0a]/30">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    
                    <div className="flex flex-col md:flex-row items-center justify-between mb-16 gap-6">
                        <div className="text-left">
                            <span className="text-[#FF8C42] text-xs font-black tracking-widest uppercase bg-[#FF6B00]/10 border border-[#FF6B00]/20 px-4 py-1.5 rounded-full">
                                Proven Products
                            </span>
                            <h2 className="text-3xl sm:text-5xl font-black text-white mt-6">
                                Advanced Technical Audits & Systems
                            </h2>
                        </div>
                        
                        {/* Filters */}
                        <div className="flex flex-wrap gap-2 bg-white/5 p-2 rounded-2xl border border-white/5 backdrop-blur-md">
                            {[
                                { id: 'all', name: 'All' },
                                { id: 'cybersecurity', name: 'Security' },
                                { id: 'ai', name: 'AI Solutions' },
                                { id: 'web', name: 'Web Apps' },
                                { id: 'mobile', name: 'Mobile Apps' }
                            ].map(filter => (
                                <button
                                    key={filter.id}
                                    onClick={() => setPortfolioFilter(filter.id)}
                                    className={`px-5 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${
                                        portfolioFilter === filter.id
                                            ? 'bg-[#FF6B00] text-white shadow-[0_0_15px_rgba(255,107,0,0.3)]'
                                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                                >
                                    {filter.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Projects Grid */}
                    <div className="grid md:grid-cols-2 gap-8">
                        {filteredProjects.map((project) => (
                            <motion.div
                                key={project.id}
                                layout
                                className={`bg-[#111111] border border-white/5 rounded-3xl p-8 flex flex-col justify-between hover:border-[#FF6B00] transition-all duration-500 hover:-translate-y-1 ${project.glow}`}
                            >
                                <div>
                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {project.tech.map((t, i) => (
                                            <span key={i} className="text-[10px] font-bold px-3 py-1 bg-white/5 border border-white/10 rounded-full text-gray-300">
                                                {t}
                                            </span>
                                        ))}
                                    </div>
                                    
                                    <h3 className="text-2xl font-black text-white mb-3 hover:text-[#FF8C42] transition-colors">{project.title}</h3>
                                    <p className="text-gray-400 text-sm leading-relaxed mb-8">{project.description}</p>
                                </div>

                                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                    <div className="flex gap-4">
                                        {Object.entries(project.stats).map(([k, v], i) => (
                                            <div key={i} className="text-left">
                                                <span className="block text-[9px] text-gray-500 uppercase font-black font-mono">{k}</span>
                                                <span className="text-white text-xs font-bold font-mono">{v}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <button 
                                        onClick={() => setSelectedProject(project)}
                                        className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:border-[#FF6B00] hover:bg-[#FF6B00] text-gray-300 hover:text-white flex items-center justify-center transition-all shadow-md"
                                    >
                                        <Eye size={18} />
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                </div>

                {/* Project Details Modal */}
                <AnimatePresence>
                    {selectedProject && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setSelectedProject(null)}
                                className="absolute inset-0 bg-black/85 backdrop-blur-md" 
                            />
                            
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative bg-[#111111] border border-white/10 rounded-[2rem] max-w-2xl w-full p-8 overflow-y-auto max-h-[85vh] z-10 shadow-2xl text-left"
                            >
                                <button 
                                    onClick={() => setSelectedProject(null)}
                                    className="absolute right-6 top-6 w-10 h-10 rounded-full bg-white/5 border border-white/5 hover:border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-all"
                                >
                                    ✕
                                </button>

                                <div className="inline-block px-3 py-1 bg-[#FF6B00]/10 border border-[#FF6B00]/30 rounded-lg text-[#FF8C42] text-xs font-bold mb-4 uppercase">
                                    {selectedProject.category}
                                </div>
                                <h3 className="text-3xl font-black text-white mb-6 pr-6">{selectedProject.title}</h3>
                                
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-sm font-black text-gray-300 mb-2 flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" /> Project Overview
                                        </h4>
                                        <p className="text-gray-400 text-sm leading-relaxed">{selectedProject.description}</p>
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-black text-gray-300 mb-2 flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-[#FF8C42]" /> Technical Challenge
                                        </h4>
                                        <p className="text-gray-400 text-sm leading-relaxed">{selectedProject.challenge}</p>
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-black text-gray-300 mb-2 flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Implemented Solution
                                        </h4>
                                        <p className="text-gray-400 text-sm leading-relaxed">{selectedProject.solution}</p>
                                    </div>

                                    <div>
                                        <h4 className="text-sm font-black text-gray-300 mb-2">Technologies Used</h4>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            {selectedProject.tech.map((t: string, i: number) => (
                                                <span key={i} className="text-xs font-bold px-3 py-1 bg-[#FF6B00]/10 text-[#FF8C42] border border-[#FF6B00]/20 rounded-lg">
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-white/5 flex justify-end">
                                    <button 
                                        onClick={() => setSelectedProject(null)}
                                        className="px-6 py-2.5 bg-white/5 border border-white/10 hover:border-white/20 rounded-xl text-sm font-bold transition-all text-white shadow-md"
                                    >
                                        Close
                                    </button>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </section>

            {/* ─── 5. Academy Platform Section ─── */}
            <section id="academy" className="relative py-32 border-t border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    
                    <div className="text-center mb-24">
                        <span className="text-[#FF8C42] text-xs font-black tracking-widest uppercase bg-[#FF6B00]/10 border border-[#FF6B00]/20 px-4 py-1.5 rounded-full">
                            Training Academy
                        </span>
                        <h2 className="text-3xl sm:text-5xl font-black text-white mt-6 mb-4">
                            Hardened Cyber & Software Programs
                        </h2>
                        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                            Skip years of theoretical research. Dive directly into hands-on attack scenarios and robust codebase construction.
                        </p>
                    </div>

                    {/* Learning Path Nodes */}
                    <div className="bg-[#111111] border border-white/5 rounded-3xl p-8 mb-16 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-32 h-32 bg-linear-to-br from-[#FF6B00]/5 to-transparent pointer-events-none" />
                        <h3 className="text-lg font-black text-white mb-8 flex items-center gap-2 relative z-10">
                            <Layers size={20} className="text-[#FF6B00]" /> Curriculum Path Milestones
                        </h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
                            {[
                                { step: '01', title: 'Networking & Web Fundamentals', desc: 'Master HTTP protocols, networking proxies, APIs, and writing performant secure server structures.' },
                                { step: '02', title: 'Advanced Full-Stack Engineering', desc: 'Build scalable interfaces, process stream layers, and implement microservices.' },
                                { step: '03', title: 'Offensive Security Audits', desc: 'Identify critical OWASP loopholes, deploy exploit scenarios, and reverse engineer applications.' },
                                { step: '04', title: 'AI Engineering & SaaS Integration', desc: 'Secure models against malicious prompts, deploy vector indexes, and fine-tune localized LLMs.' }
                            ].map((path, idx) => (
                                <div key={idx} className="bg-[#080808] border border-white/5 p-6 rounded-2xl hover:border-[#FF6B00] transition-all relative group/node shadow-lg">
                                    <div className="text-3xl font-mono font-black text-gray-800 absolute top-4 right-4 group-hover/node:text-[#FF6B00]/25 transition-colors">{path.step}</div>
                                    <h4 className="text-white font-bold text-base mb-2 mt-4 group-hover/node:text-[#FF8C42] transition-colors">{path.title}</h4>
                                    <p className="text-gray-500 text-xs leading-relaxed">{path.desc}</p>
                                    
                                    {idx < 3 && (
                                        <div className="hidden md:block absolute -right-6 top-1/2 transform -translate-y-1/2 z-20 text-[#FF6B00] opacity-40 group-hover/node:opacity-100 transition-opacity">
                                            <ChevronRight size={20} className="animate-pulse" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Courses Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {ACADEMY_COURSES.map((course) => {
                            const courseLink = `/register/student?subdomain=${subdomain}`;
                            return (
                                <div 
                                    key={course.id}
                                    className="bg-[#111111] border border-white/5 rounded-3xl overflow-hidden hover:border-[#FF6B00] transition-all duration-500 flex flex-col group shadow-lg"
                                >
                                    <div className="relative h-48 overflow-hidden">
                                        <div className="absolute inset-0 bg-linear-to-t from-[#111111] to-transparent z-10" />
                                        <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-85 group-hover:opacity-100" />
                                        <div className="absolute top-4 right-4 z-20 px-3 py-1 bg-[#FF6B00] text-white text-xs font-black rounded-lg shadow-md">{course.category}</div>
                                    </div>

                                    <div className="p-6 flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center gap-1 text-yellow-400 text-xs mb-3 font-bold">
                                                <Star size={14} fill="currentColor" /> {course.rating} <span className="text-gray-500 font-mono">({course.studentsCount})</span>
                                            </div>
                                            <h3 className="text-xl font-bold text-white mb-3 line-clamp-2 group-hover:text-[#FF8C42] transition-colors">{course.title}</h3>
                                            
                                            <div className="flex flex-wrap gap-1.5 mb-6">
                                                {course.skills.map((s, i) => (
                                                    <span key={i} className="text-[9px] font-bold px-2 py-0.5 bg-white/5 border border-white/5 rounded text-gray-400">{s}</span>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            {course.progress > 0 && (
                                                <div className="mb-6 space-y-1.5">
                                                    <div className="flex justify-between text-[10px] font-bold">
                                                        <span className="text-gray-400">Preview Progress</span>
                                                        <span className="text-[#FF8C42] font-mono">{course.progress}%</span>
                                                    </div>
                                                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                                        <div className="h-full bg-[#FF6B00]" style={{ width: `${course.progress}%` }} />
                                                    </div>
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
                                                <div className="text-left">
                                                    <span className="block text-[9px] text-gray-500 line-through font-mono">{course.originalPrice}</span>
                                                    <span className="text-white font-black text-lg font-mono">{course.price}</span>
                                                </div>
                                                <Link href={courseLink} className="px-5 py-2.5 bg-[#FF6B00]/10 border border-[#FF6B00]/20 hover:border-[#FF6B00] hover:bg-[#FF6B00] text-[#FF8C42] hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-md">
                                                    Enroll Now <ChevronRight size={14} />
                                                </Link>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                </div>
            </section>

            {/* ─── 6. Cybersecurity Lab & Shell Interface ─── */}
            <section id="lab" className="relative py-32 border-t border-white/5 bg-[#080808]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    
                    <div className="text-center mb-24">
                        <span className="text-[#FF8C42] text-xs font-black tracking-widest uppercase bg-[#FF6B00]/10 border border-[#FF6B00]/20 px-4 py-1.5 rounded-full">
                            Ethical Hacking Lab
                        </span>
                        <h2 className="text-3xl sm:text-5xl font-black text-white mt-6 mb-4">
                            Interactive Sandbox Core Shell
                        </h2>
                        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                            Interact directly with our simulator to scan active ports, decrypt SHA-256 blocks, or trace network threats.
                        </p>
                    </div>

                    <div className="grid lg:grid-cols-12 gap-8 items-stretch">
                        
                        {/* Interactive Terminal */}
                        <div className="lg:col-span-8 bg-[#0a0a0c] border border-white/10 rounded-3xl overflow-hidden flex flex-col justify-between shadow-2xl relative">
                            {/* Window Header */}
                            <div className="bg-[#111113] px-6 py-4 flex items-center justify-between border-b border-white/5">
                                <div className="flex items-center gap-2">
                                    <div className="w-3.5 h-3.5 rounded-full bg-red-500/80" />
                                    <div className="w-3.5 h-3.5 rounded-full bg-yellow-500/80" />
                                    <div className="w-3.5 h-3.5 rounded-full bg-green-500/80" />
                                </div>
                                <span className="text-xs text-gray-400 font-black tracking-wider flex items-center gap-1.5 font-mono">
                                    <Terminal size={14} className="text-[#FF6B00]" /> interactive_security_shell.sh
                                </span>
                                <div className="w-16 h-1" />
                            </div>

                            {/* Shell Output lines */}
                            <div className="p-6 font-mono text-xs text-gray-300 space-y-3 min-h-[300px] overflow-y-auto max-h-[400px] text-left" dir="ltr">
                                {terminalHistory.map((line, idx) => (
                                    <div key={idx} className="whitespace-pre-wrap">
                                        {line}
                                    </div>
                                ))}
                                <div ref={terminalEndRef} />
                            </div>

                            {/* Shell command input */}
                            <form onSubmit={handleTerminalSubmit} className="bg-[#0c0c0e] px-6 py-4 border-t border-white/5 flex items-center gap-2" dir="ltr">
                                <span className="font-mono text-xs text-[#FF6B00] font-bold">yassin@labs:~$</span>
                                <input
                                    type="text"
                                    value={terminalInput}
                                    onChange={(e) => setTerminalInput(e.target.value)}
                                    placeholder="Type 'help' and press Enter..."
                                    className="flex-1 bg-transparent border-none outline-none font-mono text-xs text-white focus:ring-0 placeholder-gray-700"
                                />
                                <button type="submit" className="px-4 py-1.5 bg-[#FF6B00]/10 border border-[#FF6B00]/30 hover:bg-[#FF6B00] text-[#FF8C42] hover:text-white rounded-lg text-[10px] font-bold font-mono transition-all">
                                    RUN_COMMAND
                                </button>
                            </form>
                        </div>

                        {/* Diagnostics metrics board */}
                        <div className="lg:col-span-4 bg-[#111111] border border-white/5 rounded-3xl p-6 flex flex-col justify-between shadow-xl">
                            <div>
                                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-white/5 pb-3">
                                    <Activity size={18} className="text-[#FF8C42] animate-pulse" /> Active Host Status
                                </h3>

                                <div className="space-y-6">
                                    {/* CPU */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs font-bold font-mono">
                                            <span className="text-gray-400">CPU Load Metrics</span>
                                            <span className="text-white">{systemMetrics.cpu}%</span>
                                        </div>
                                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-linear-to-r from-[#FF6B00] to-[#FF8C42] transition-all duration-1000" 
                                                style={{ width: `${systemMetrics.cpu}%` }} 
                                            />
                                        </div>
                                    </div>

                                    {/* RAM */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs font-bold font-mono">
                                            <span className="text-gray-400">Memory Load (RAM)</span>
                                            <span className="text-white">{systemMetrics.ram}%</span>
                                        </div>
                                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                            <div 
                                                className="h-full bg-linear-to-r from-[#FF6B00] to-[#FF8C42] transition-all duration-1000" 
                                                style={{ width: `${systemMetrics.ram}%` }} 
                                            />
                                        </div>
                                    </div>

                                    {/* Network traffic */}
                                    <div className="flex justify-between items-center py-2 border-y border-white/5">
                                        <span className="text-xs text-gray-400 font-bold">Network Traffic Flow</span>
                                        <span className="text-xs text-emerald-400 font-mono font-bold flex items-center gap-1">
                                            <Radio size={12} className="animate-ping" /> {systemMetrics.network} Mb/s
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Threat rating badging */}
                            <div className="bg-[#08080a] border border-white/5 rounded-2xl p-4 mt-6 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                                        systemMetrics.threatLevel === 'SECURE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400 animate-pulse'
                                    }`}>
                                        <Shield size={20} />
                                    </div>
                                    <div className="text-left">
                                        <span className="block text-[10px] text-gray-500 font-bold uppercase font-mono font-black">FIREWALL_RATING</span>
                                        <span className="text-white text-xs font-black font-mono">{systemMetrics.threatLevel}</span>
                                    </div>
                                </div>
                                <span className={`text-xs font-bold px-2.5 py-1 rounded-lg font-mono ${
                                    systemMetrics.threatLevel === 'SECURE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                                }`}>
                                    {systemMetrics.threatPercent}% Threat
                                </span>
                            </div>
                        </div>

                    </div>

                </div>
            </section>

            {/* ─── 7. Mobile App Companion Section ─── */}
            <section className="relative py-32 border-t border-white/5 bg-[#0a0a0c]/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-12 gap-16 items-center">
                        
                        {/* Interactive iOS Mockup */}
                        <div className="lg:col-span-5 flex justify-center">
                            <div className="relative w-72 h-[550px] bg-black rounded-[3rem] border-4 border-white/10 shadow-2xl p-3 flex flex-col justify-between overflow-hidden">
                                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-full z-20 flex items-center justify-center border border-white/5">
                                    <div className="w-3.5 h-3.5 rounded-full bg-slate-900 border border-white/10 mr-4" />
                                    <div className="w-2 h-2 rounded-full bg-slate-950 border border-white/10" />
                                </div>

                                <div className="relative w-full h-full bg-[#08080a] rounded-[2.3rem] overflow-hidden p-5 flex flex-col justify-between border border-white/5">
                                    <div className="space-y-4 mt-8">
                                        <div className="flex justify-between items-center">
                                            <span className="text-[10px] text-gray-500 font-bold font-mono">9:41 AM</span>
                                            <div className="flex gap-1 items-center">
                                                <div className="w-3 h-2 bg-white/30 rounded-sm" />
                                                <div className="w-4 h-2 bg-[#FF6B00] rounded-sm" />
                                            </div>
                                        </div>

                                        {/* Phone Dashboard view */}
                                        <div className="space-y-4 text-left">
                                            <div className="bg-[#111113] p-3.5 rounded-2xl border border-white/5 space-y-2">
                                                <span className="text-[9px] text-[#FF8C42] font-black">Welcome back, User</span>
                                                <h4 className="text-white text-xs font-bold">Secure Core Modules</h4>
                                                <div className="flex justify-between text-[8px] text-gray-400">
                                                    <span>Lab Progression</span>
                                                    <span className="font-mono">72%</span>
                                                </div>
                                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                                    <div className="h-full bg-[#FF6B00] w-[72%]" />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                                                    <span className="block text-[#FF8C42] font-black text-sm font-mono">12</span>
                                                    <span className="text-[8px] text-gray-400">Pending Lectures</span>
                                                </div>
                                                <div className="bg-white/5 p-3 rounded-xl border border-white/5 text-center">
                                                    <span className="block text-emerald-400 font-black text-sm font-mono">4</span>
                                                    <span className="text-[8px] text-gray-400">Completed Audits</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Mobile push notification */}
                                    <div className="bg-[#FF6B00]/10 border border-[#FF6B00]/30 p-3 rounded-xl flex items-center gap-2 text-left">
                                        <Shield className="text-[#FF8C42] w-5 h-5 flex-shrink-0" />
                                        <div>
                                            <p className="text-[9px] text-white font-bold">New Security Sandbox</p>
                                            <p className="text-[8px] text-gray-400 mt-0.5">Exploit Lab-05 is now online.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Mobile Capabilities Copy */}
                        <div className="lg:col-span-7 text-left">
                            <span className="text-[#FF8C42] text-xs font-black tracking-widest uppercase bg-[#FF6B00]/10 border border-[#FF6B00]/20 px-4 py-1.5 rounded-full">
                                Native Companion Apps
                            </span>
                            <h2 className="text-3xl sm:text-5xl font-black text-white mt-6 mb-8">
                                Learn Offensive Security Anywhere
                            </h2>
                            
                            <p className="text-gray-400 text-base leading-relaxed mb-10">
                                Access video lectures, download lab materials, and verify code security checks on the go. Our customized companion application offers synchronous offline reading modules.
                            </p>

                            <div className="space-y-6 mb-12">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#FF8C42] flex-shrink-0">
                                        <Download size={20} />
                                    </div>
                                    <div>
                                        <h4 className="text-white font-bold text-base mb-1">Offline Lecture Downloading</h4>
                                        <p className="text-gray-500 text-xs leading-relaxed">Save course streams locally. Review complex reverse-engineering guides during offline periods.</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-[#FF8C42] flex-shrink-0">
                                        <PlayCircle size={20} />
                                    </div>
                                    <div>
                                        <h4 className="text-white font-bold text-base mb-1">In-App Code Sandboxing</h4>
                                        <p className="text-gray-500 text-xs leading-relaxed">Write minor code blocks and run security compilation diagnostics inside the sandbox shell.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Download Badges */}
                            <div className="flex flex-wrap gap-4">
                                <a href="#" className="flex items-center gap-3 bg-[#111113] border border-white/10 hover:border-[#FF6B00] px-6 py-3 rounded-2xl transition-all shadow-md">
                                    <AppleIcon className="w-6 h-6 text-white" />
                                    <div className="text-left">
                                        <span className="block text-[8px] text-gray-500 uppercase font-black">Download on the</span>
                                        <span className="text-white font-bold text-sm">App Store</span>
                                    </div>
                                </a>
                                <a href="#" className="flex items-center gap-3 bg-[#111113] border border-white/10 hover:border-[#FF6B00] px-6 py-3 rounded-2xl transition-all shadow-md">
                                    <PlayIcon className="w-6 h-6 text-white" />
                                    <div className="text-left">
                                        <span className="block text-[8px] text-gray-500 uppercase font-black">Get it on</span>
                                        <span className="text-white font-bold text-sm">Google Play</span>
                                    </div>
                                </a>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* ─── 8. Testimonials Section ─── */}
            <section id="testimonials" className="relative py-32 border-t border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    
                    <div className="text-center mb-24">
                        <span className="text-[#FF8C42] text-xs font-black tracking-widest uppercase bg-[#FF6B00]/10 border border-[#FF6B00]/20 px-4 py-1.5 rounded-full">
                            Testimonials
                        </span>
                        <h2 className="text-3xl sm:text-5xl font-black text-white mt-6 mb-4">
                            Vouched By Enterprise Engineers
                        </h2>
                    </div>

                    <div className="max-w-4xl mx-auto">
                        <div className="relative bg-[#111113] border border-white/5 rounded-3xl p-8 sm:p-12 shadow-2xl overflow-hidden min-h-[300px] flex flex-col justify-between">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-linear-to-bl from-[#FF6B00]/5 to-transparent rounded-bl-3xl pointer-events-none" />
                            
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTestimonial}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.4 }}
                                    className="text-left"
                                >
                                    {/* Star Rating */}
                                    <div className="flex gap-1 text-yellow-400 mb-6">
                                        {[...Array(TESTIMONIALS[activeTestimonial].rating)].map((_, i) => (
                                            <Star key={i} size={16} fill="currentColor" />
                                        ))}
                                    </div>
                                    
                                    <p className="text-gray-300 text-lg leading-relaxed mb-8 font-medium">
                                        "{TESTIMONIALS[activeTestimonial].feedback}"
                                    </p>

                                    <div className="flex items-center gap-4 mt-8 pt-6 border-t border-white/5">
                                        <img 
                                            src={TESTIMONIALS[activeTestimonial].avatar} 
                                            alt={TESTIMONIALS[activeTestimonial].name}
                                            className="w-12 h-12 rounded-full border border-white/10 object-cover"
                                        />
                                        <div>
                                            <h4 className="text-white font-bold text-base">{TESTIMONIALS[activeTestimonial].name}</h4>
                                            <p className="text-gray-500 text-xs mt-0.5">
                                                {TESTIMONIALS[activeTestimonial].role} @ <span className="text-[#FF8C42] font-semibold">{TESTIMONIALS[activeTestimonial].company}</span>
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            </AnimatePresence>

                            {/* Nav buttons */}
                            <div className="flex gap-2 self-end mt-8">
                                <button 
                                    onClick={prevTestimonial}
                                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:border-[#FF6B00] text-gray-400 hover:text-white flex items-center justify-center transition-colors"
                                >
                                    <ChevronLeft size={18} />
                                </button>
                                <button 
                                    onClick={nextTestimonial}
                                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 hover:border-[#FF6B00] text-gray-400 hover:text-white flex items-center justify-center transition-colors"
                                >
                                    <ChevronRight size={18} />
                                </button>
                            </div>
                        </div>
                    </div>

                </div>
            </section>

            {/* ─── 9. Contact / Assistant Hybrid Section ─── */}
            <section id="contact" className="relative py-32 border-t border-white/5 bg-[#080808]/80">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid lg:grid-cols-12 gap-16 items-start">
                        
                        {/* Intelligent Chatbot Assistance */}
                        <div className="lg:col-span-6 bg-[#0a0a0c] border border-white/10 rounded-3xl p-6 shadow-2xl flex flex-col justify-between min-h-[450px]">
                            <div>
                                <div className="flex items-center justify-between pb-4 border-b border-white/5 mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="relative w-3 h-3 rounded-full bg-emerald-500">
                                            <span className="absolute inset-0 rounded-full bg-emerald-500 animate-ping" />
                                        </div>
                                        <div>
                                            <h3 className="text-white font-bold text-sm text-left">Intelligent Agent</h3>
                                            <span className="block text-[8px] text-gray-500 text-left uppercase font-mono">AUTONOMOUS DIAGNOSTICS</span>
                                        </div>
                                    </div>
                                    <span className="text-[10px] text-gray-500 font-mono font-bold">SYSTEM ACTIVE</span>
                                </div>

                                {/* Message log */}
                                <div className="space-y-4 max-h-[300px] overflow-y-auto mb-6 text-left">
                                    {chatMessages.map((msg, index) => (
                                        <div 
                                            key={index}
                                            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div className={`max-w-[80%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                                                msg.sender === 'user' 
                                                    ? 'bg-[#FF6B00] text-white rounded-br-none' 
                                                    : 'bg-[#111113] border border-white/5 text-gray-300 rounded-bl-none'
                                            }`}>
                                                {msg.text}
                                            </div>
                                        </div>
                                    ))}
                                    {isBotTyping && (
                                        <div className="flex justify-start">
                                            <div className="bg-[#111113] border border-white/5 text-gray-500 rounded-2xl rounded-bl-none px-4 py-2.5 text-xs font-mono animate-pulse">
                                                agent is computing response...
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Chat input */}
                            <form onSubmit={handleChatSubmit} className="flex gap-2 pt-4 border-t border-white/5">
                                <input 
                                    type="text"
                                    value={userChatMessage}
                                    onChange={(e) => setUserChatMessage(e.target.value)}
                                    placeholder="Ask about cybersecurity audits, course curriculum..."
                                    className="flex-1 bg-[#111113] border border-white/5 focus:border-[#FF6B00] rounded-xl px-4 py-3 text-xs text-white outline-none focus:ring-0 placeholder-gray-600"
                                />
                                <button type="submit" className="w-12 h-12 rounded-xl bg-[#FF6B00] hover:bg-[#FF8C42] text-white flex items-center justify-center transition-colors">
                                    <Send size={18} />
                                </button>
                            </form>
                        </div>

                        {/* Traditional Request Form */}
                        <div className="lg:col-span-6 bg-[#111113] border border-white/5 rounded-3xl p-8 shadow-xl text-left">
                            <span className="text-[#FF8C42] text-xs font-black tracking-widest uppercase bg-[#FF6B00]/10 border border-[#FF6B00]/20 px-4 py-1.5 rounded-full">
                                Consulting Form
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-black text-white mt-6 mb-2">
                                Launch Your Security Audit
                            </h2>
                            <p className="text-gray-400 text-xs leading-relaxed mb-8">
                                Leave your information below. We will review your application and send you a technical roadmap within 12 hours.
                            </p>

                            <form className="space-y-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Full Name</label>
                                        <input 
                                            type="text" 
                                            placeholder="Enter your name" 
                                            className="w-full bg-[#08080a] border border-white/5 focus:border-[#FF6B00] rounded-xl px-4 py-3 text-sm text-white outline-none focus:ring-0 placeholder-gray-700"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Email Address</label>
                                        <input 
                                            type="email" 
                                            placeholder="name@company.com" 
                                            className="w-full bg-[#08080a] border border-white/5 focus:border-[#FF6B00] rounded-xl px-4 py-3 text-sm text-white outline-none focus:ring-0 placeholder-gray-700"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Requested Service</label>
                                    <select className="w-full bg-[#08080a] border border-white/5 focus:border-[#FF6B00] rounded-xl px-4 py-3 text-sm text-gray-400 outline-none focus:ring-0">
                                        <option>Select an audit module...</option>
                                        <option>Cybersecurity Audits / Vulnerability Assessments</option>
                                        <option>Full-Stack Web Architecture Development</option>
                                        <option>Mobile Application Obfuscation & Hardening</option>
                                        <option>Secure AI Integrations & SaaS Builds</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Project Outline</label>
                                    <textarea 
                                        rows={4}
                                        placeholder="Describe your current software context, challenges, or security requirements..."
                                        className="w-full bg-[#08080a] border border-white/5 focus:border-[#FF6B00] rounded-xl px-4 py-3 text-sm text-white outline-none focus:ring-0 placeholder-gray-700"
                                    />
                                </div>

                                <button 
                                    type="submit" 
                                    className="w-full py-4 bg-[#FF6B00] hover:bg-[#FF8C42] text-white font-black text-base rounded-2xl transition-all shadow-[0_0_20px_rgba(255,107,0,0.3)]"
                                >
                                    Transmit Consulting Request
                                </button>
                            </form>
                        </div>

                    </div>
                </div>
            </section>

            {/* ─── Premium Footer ─── */}
            <footer className="relative py-16 border-t border-white/5 bg-[#050505]">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-8 pb-8 border-b border-white/5">
                        
                        <div className="text-left">
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-linear-to-r from-white to-gray-400">YASSIN LABS</span>
                            <span className="block text-[8px] text-gray-500 uppercase tracking-widest mt-1">Offensive Security & Soft Arch</span>
                        </div>

                        {/* Social linkages */}
                        <div className="flex gap-4">
                            <a href="#" className="w-10 h-10 rounded-xl bg-white/5 hover:bg-[#FF6B00] text-gray-400 hover:text-white flex items-center justify-center transition-colors shadow-sm">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                            </a>
                            <a href="#" className="w-10 h-10 rounded-xl bg-white/5 hover:bg-[#FF6B00] text-gray-400 hover:text-white flex items-center justify-center transition-colors shadow-sm">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                            </a>
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-8">
                        <p className="text-gray-600 text-xs font-bold">
                            &copy; {new Date().getFullYear()} Yassin Labs Academy & Security Diagnostics. All rights reserved.
                        </p>
                        
                        <div className="text-xs font-bold text-gray-500">
                            Powered by <span className="text-[#FF8C42] font-black">Al-Shater Academy</span>
                        </div>
                    </div>

                </div>
            </footer>

        </div>
    );
}

// ────────── SVG Icon Helpers ──────────
function AppleIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-1 .04-2.2.67-2.92 1.49-.62.71-1.16 1.85-1.01 2.96 1.09.08 2.22-.58 2.94-1.39z"/>
        </svg>
    );
}

function PlayIcon(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
            <path d="M3.609 0c-.355.012-.663.155-.89.373L14.78 12.413l7.971-8.083c-.3-.298-.8-.328-1.314-.078L3.987.03C3.864.01 3.737.002 3.609 0zm19.141 5.39c-.116.059-.226.136-.328.228L15.42 12.986l7.002 7.1c.3-.3.49-.78.49-1.395V6.785c0-.623-.195-1.104-.492-1.395a1.2 1.2 0 00-.31-.194v.194zm-14.73 8.35L2.695 23.633c.227.218.535.36.89.367a1.2 1.2 0 00.402-.078l17.453-4.223c.513-.25 1.013-.22 1.313.078l-7.972-8.082-7.16 7.234zM1.002 1.22v21.562c0 .615.19 1.095.49 1.395l11.458-11.602L1.492.32c-.3.3-.49.78-.49 1.395z"/>
        </svg>
    );
}
