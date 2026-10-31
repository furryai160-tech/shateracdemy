'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchAPI } from '../lib/api';
import { getStoredToken, getStoredUser, clearAuthSession, getDashboardUrlForUser } from '../lib/auth';
import DeveloperCredits from './DeveloperCredits';
import {
    ArrowRight, CheckCircle2, Star, Play, Code2, Database, Shield, Smartphone,
    Cpu, Sparkles, Layers, BookOpen, Users, Trophy, Compass, ArrowUpRight,
    Terminal, Lock, Search, Check, ChevronRight, BarChart3, Clock, Laptop,
    GraduationCap, MessageSquare, Flame, CheckCircle, ExternalLink, Zap,
    Share2, Award, FolderGit2, Boxes, HeartHandshake, Eye, GitPullRequest,
    Server, Activity, CheckSquare, Sparkle, Binary, Workflow, Copy, CheckCheck,
    TrendingUp, Rocket, TerminalSquare, CompassIcon, MonitorSmartphone, ShieldCheck,
    Sun, Moon
} from 'lucide-react';

// ────────── Interactive Code Sandbox Snippets for Yasseen's Stack ──────────
const STACK_CODE_SNIPPETS = {
    rust: {
        title: 'Rust High-Performance Async Worker',
        file: 'src/engine/processor.rs',
        lang: 'Rust',
        code: `// Zero-allocation packet processing pipeline in Rust
pub async fn process_data_stream(mut stream: TcpStream) -> Result<(), EngineError> {
    let mut buffer = BytesMut::with_capacity(64 * 1024);
    while let Ok(bytes_read) = stream.read_buf(&mut buffer).await {
        if bytes_read == 0 { break; }
        tokio::spawn(async move {
            let parsed_event = zero_copy_deserialize(&buffer)?;
            event_bus::publish("telemetry.inbound", parsed_event).await;
        });
        buffer.clear();
    }
    Ok(())
}`,
        output: '⚡ Compiled with LLVM 18 · SIMD Enabled · 0.12ms Latency'
    },
    go: {
        title: 'Go Distributed WebSocket Broker',
        file: 'pkg/realtime/hub.go',
        lang: 'Go',
        code: `// High-concurrency socket channel multiplexer
func (h *Hub) Run() {
    for {
        select {
        case client := <-h.Register:
            h.Clients[client] = true
            metrics.ActiveSockets.Inc()
        case message := <-h.Broadcast:
            for client := range h.Clients {
                select {
                case client.Send <- message:
                default:
                    close(client.Send)
                    delete(h.Clients, client)
                }
            }
        }
    }
}`,
        output: '🚀 Concurrency: 50,000 active channels · Go Rutines: 120ms tick'
    },
    nextjs: {
        title: 'Next.js 15 Server Action & Optimistic Mutation',
        file: 'app/actions/transaction.ts',
        lang: 'TypeScript',
        code: `'use server';
import { prisma } from '@/lib/db';
import { redis } from '@/lib/redis';
import { revalidateTag } from 'next/cache';

export async function processTransaction(txId: string, amount: number) {
    const session = await auth();
    if (!session) throw new UnauthorizedError();

    const result = await prisma.$transaction(async (tx) => {
        const entry = await tx.ledger.create({ data: { txId, amount, userId: session.user.id } });
        await redis.set(\`balance:\${session.user.id}\`, entry.newBalance);
        return entry;
    });

    revalidateTag('user-portfolio');
    return { success: true, balance: result.newBalance };
}`,
        output: '🔥 Next.js App Router · Edge Cache Invalidation · ACID Guaranteed'
    },
    ai: {
        title: 'Autonomous RAG & Semantic Vector Indexing',
        file: 'src/ai/retrieval_agent.ts',
        lang: 'TypeScript',
        code: `import { OpenAIEmbeddings } from '@langchain/openai';
import { prisma } from '@/lib/db';

export class SemanticRetriever {
    private embeddings = new OpenAIEmbeddings({ model: 'text-embedding-3-small' });

    async queryKnowledgeBase(prompt: string, topK = 5) {
        const vector = await this.embeddings.embedQuery(prompt);
        return prisma.$queryRaw\`
            SELECT id, title, content, 1 - (embedding <=> \${vector}::vector) as similarity
            FROM "CodeDocument"
            ORDER BY similarity DESC
            LIMIT \${topK};
        \`;
    }
}`,
        output: '🤖 TypeScript & pgvector HNSW Index · Cosine similarity latency: 8.4ms'
    }
};

// ────────── Learning Paths Data (Baccalaureate Informatics & Engineering Academy) ──────────
const LEARNING_PATHS = [
    {
        number: '01',
        title: 'مسار أولى بكالوريا (1ère Bac)',
        subtitle: 'المفاهيم التأسيسية، التفكير الخوارزمي ومخططات التدفق',
        tags: ['أولى بكالوريا', 'Variables & Types', 'Logic Operations', 'Conditions & Loops', 'Flowcharts', 'Exams Practice'],
        description: 'تأسيس متين للمرحلة الأولى: فهم طريقة عمل الحاسوب، تمثيل البيانات، كتابة الخوارزميات الأولى، تحليل الجمل الشرطية والتكرارية، وحل المسائل التدريبية النموذجية.',
        highlight: 'بناء أرضية منطقية صلبة تضمن الاستيعاب التام والتفوق المبكر في مادة علوم الحاسب.',
        duration: 'الفصل الدراسي الأول والثاني',
        projects: 'تطبيقات وتمارين عملية مكثفة'
    },
    {
        number: '02',
        title: 'مسار تانية بكالوريا (2ème Bac)',
        subtitle: 'هياكل البيانات، الدوال والخوارزميات المتقدمة',
        tags: ['تانية بكالوريا', 'Arrays & Lists', 'Matrices', 'Functions & Procedures', 'Sorting & Search', 'Algorithmic Complexity'],
        description: 'التعمق في هياكل البيانات: المصفوفات الأحادية والثنائية، تجزئة البرامج إلى دوال وإجراءات، تقنيات الفرز والبحث السريع، والتدريب المكثف على المسائل المركبة.',
        highlight: 'الانتقال من الأساسيات إلى التفكير البرمجي التجريدي والهيكلي المتقدم.',
        duration: 'برنامج أكاديمي شامل',
        projects: 'مشاريع خوارزمية ونماذج اختبارات'
    },
    {
        number: '03',
        title: 'مسار تالتة بكالوريا (Final Bac)',
        subtitle: 'المنهج النهائي، قواعد البيانات وتطبيقات الويب',
        tags: ['تالتة بكالوريا', 'Relational DB', 'SQL Queries', 'Web Technologies', 'System Modeling', 'Baccalaureate Final'],
        description: 'تغطية شاملة واحترافية لمقرر السنة النهائية: تحليل ونمذجة قواعد البيانات (ERD & SQL)، أساسيات وتقنيات الويب، ربط النظم، والتدريب على الامتحانات الرسمية.',
        highlight: 'التحضير الأكاديمي والعملي الكامل لاجتياز الامتحان النهائي بتقدير امتياز وتأهيل مباشر للجامعة.',
        duration: 'العام الدراسي الكامل',
        projects: 'مشروع تخرج تطبيقي + حل امتحانات سابقة'
    },
    {
        number: '04',
        title: 'معسكر الامتحانات الوزارية والمراجعة',
        subtitle: 'حل وتحليل نماذج امتحانات البكالوريا السابقة',
        tags: ['نماذج الامتحانات', 'Official Exams', 'Problem Analysis', 'Time Management', 'Full Score Strategy'],
        description: 'ورشات عمل مكثفة مخصصة لحل أكثر من 30 نموذج امتحان وزاري سابق بالتفصيل، استخراج الأنماط المتكررة، تجنب الفخاخ الشائعة، وكيفية تنظيم ورقة الإجابة.',
        highlight: 'استراتيجيات مجربة لحصد العلامة الكاملة وإدارة وقت الامتحان بثقة تامة.',
        duration: 'معسكر مراجعات مكثف',
        projects: 'بنك حلول 30+ امتحان رسمي'
    },
    {
        number: '05',
        title: 'مختبر أمن تطبيقات الويب (Web AppSec)',
        subtitle: 'الأمن السيبراني، حماية البيانات واختبار الاختراق',
        tags: ['أمن الويب', 'OWASP Top 10', 'Data Security', 'Web Pentesting', 'Secure Coding', 'API Defense'],
        description: 'مستوى احترافي لطلاب البكالوريا والشغوفين بالتقنية: اكتشاف ثغرات الويب الشائعة، حماية قواعد البيانات من حقن SQL، تأمين الجلسات، والممارسات البرمجية الآمنة.',
        highlight: 'تخصص أمن تطبيقات الويب العملي لحماية البيانات وفهم منظومة الحماية الحديثة.',
        duration: '8 أسابيع تدريبية',
        projects: 'مختبرات فحص واختبار أمني'
    },
    {
        number: '06',
        title: 'مسار التأهيل الجامعي وهندسة البرمجيات',
        subtitle: 'الانتقال من البكالوريا إلى هندسة النظم الحديثة',
        tags: ['هندسة النظم', 'Modern Full-Stack', 'TypeScript', 'Next.js', 'Clean Architecture', 'Engineering Prep'],
        description: 'جسر متقدم يربط بين مناهج البكالوريا واحتياجات كليات الهندسة والشركات التقنية العالمية: بناء تطبيقات حقيقية، إدارة الأكواد بـ Git، وهندسة البرمجيات الاحترافية.',
        highlight: 'تجهيز الطالب ليكون رائداً في تخصصه الجامعي وسوق العمل البرمجي منذ سن مبكرة.',
        duration: 'مسار هندسي متقدم',
        projects: 'بناء نظام متكامل من الصفر'
    }
];

// ────────── Real Projects Data ──────────
const REAL_PROJECTS = [
    {
        id: 'finora',
        title: 'Finora',
        subtitle: 'Financial Management & Treasury Platform',
        category: 'Enterprise SaaS',
        tech: ['Next.js 15', 'TypeScript', 'PostgreSQL', 'Prisma', 'Redis', 'Chart.js'],
        description: 'A multi-tenant corporate treasury and cash flow intelligence platform handling real-time currency conversion, ledger reconciliation, and predictive budget forecasting.',
        metrics: {
            latency: '18ms API response',
            throughput: '12K transactions/sec',
            security: 'AES-256 encrypted ledger'
        },
        highlights: [
            'Event-driven ledger architecture with PostgreSQL ACID transactions',
            'Interactive financial charts with drill-down breakdown',
            'Role-based access control (RBAC) with granular tenant separation'
        ]
    },
    {
        id: 'nexa',
        title: 'Nexa',
        subtitle: 'Modern Collaborative SaaS Workspace',
        category: 'Productivity Platform',
        tech: ['React', 'Go Backend', 'WebSockets', 'PostgreSQL', 'Docker'],
        description: 'Real-time collaborative document and project workspace with live multi-cursor synchronization, nested permission trees, and webhook automations.',
        metrics: {
            latency: '< 8ms sync latency',
            uptime: '99.99% availability',
            users: '50K concurrent sockets'
        },
        highlights: [
            'Operational Transformation (OT) for simultaneous document editing',
            'Blazing-fast Go microservices handling WebSocket channels',
            'Automated CI/CD deployment with container orchestration'
        ]
    },
    {
        id: 'medix',
        title: 'Medix',
        subtitle: 'Healthcare & Telemedicine Platform',
        category: 'HealthTech Platform',
        tech: ['React Native', 'Node.js', 'WebRTC', 'MongoDB', 'AWS S3'],
        description: 'HIPAA-compliant telehealth application enabling encrypted peer-to-peer video consultations, electronic prescription dispatch, and dynamic appointment scheduling.',
        metrics: {
            video: '1080p 60fps WebRTC',
            encryption: 'End-to-End E2EE',
            speed: 'Offline first sync'
        },
        highlights: [
            'Zero-knowledge encrypted medical records vault',
            'Low-latency WebRTC video signaling with automatic fallback',
            'Cross-platform iOS and Android mobile native client'
        ]
    },
    {
        id: 'flow',
        title: 'Flow',
        subtitle: 'Intelligent Team Workflow & AI Engine',
        category: 'AI Software',
        tech: ['Rust', 'TypeScript', 'Node.js', 'Vector DB', 'Next.js 15'],
        description: 'Autonomous engineering workspace that indexes technical documentation, automates code review pipelines, and summarizes deployment metrics via local LLMs.',
        metrics: {
            retrieval: '12ms vector search',
            memory: 'Rust memory-safe core',
            accuracy: '98.2% parsing'
        },
        highlights: [
            'Hybrid RAG engine with pgvector and semantic embeddings',
            'High-throughput Rust worker service for file chunking',
            'Clean minimalist interface with instant search keyboard shortcuts'
        ]
    }
];

// ────────── Tech Stack Matrix for Yasseen Sabry ──────────
const TECH_STACK_MATRIX = [
    {
        category: 'Core Languages',
        skills: ['TypeScript', 'JavaScript', 'Rust', 'Go', 'SQL', 'HTML5 / CSS3'],
        desc: 'Polyglot proficiency spanning low-level memory-managed systems to rapid high-level web interfaces.'
    },
    {
        category: 'Frontend Engineering',
        skills: ['React', 'Next.js App Router', 'React Native', 'Expo', 'Component Architecture', 'Tailwind CSS', 'Web Performance'],
        desc: 'Pixel-perfect, accessible, state-driven interfaces optimized for high Core Web Vitals.'
    },
    {
        category: 'Backend & Distributed Systems',
        skills: ['Node.js', 'NestJS', 'Express.js', 'Go Backend', 'Rust Tokio', 'REST APIs', 'gRPC', 'WebSockets', 'Microservices'],
        desc: 'High-throughput, event-driven backends designed for sub-millisecond response times.'
    },
    {
        category: 'Databases & Caching',
        skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Prisma ORM', 'Database Indexing', 'Data Modeling'],
        desc: 'ACID-compliant relational design, cache-aside architectures, and high-volume data streams.'
    },
    {
        category: 'AI & Intelligent Systems',
        skills: ['LLM Integration', 'Vercel AI SDK', 'Vector Databases (pgvector/Pinecone)', 'RAG Pipelines', 'AI Backend Systems', 'AI Automation'],
        desc: 'Practical integration of AI models into production applications and agentic workflows.'
    },
    {
        category: 'Web Cyber Security & Web AppSec',
        skills: ['OWASP Top 10', 'Web Penetration Testing', 'API Security Auditing', 'JWT & OAuth2 Hardening', 'XSS & CSRF Defense', 'SQLi Prevention', 'Burp Suite Web Auditing', 'Secure Code Review'],
        desc: 'Specialized web application security, offensive penetration testing, defensive architecture, and vulnerability remediation for web applications.'
    },
    {
        category: 'DevOps, Cloud & Architecture',
        skills: ['Docker', 'Linux Admin', 'CI/CD Pipelines', 'Clean Architecture', 'SOLID Principles', 'Design Patterns', 'AppSec Hardening'],
        desc: 'Automated build/test/deploy pipelines and structured, maintainable code architectures.'
    }
];

// ────────── Baccalaureate Student Outcomes & Verified Reviews ──────────
const STUDENT_REVIEWS = [
    {
        student: 'عمر التلمساني',
        role: 'طالب بكالوريا — علوم الحاسب والمعلوماتية',
        course: 'منهج تالتة بكالوريا: علوم الحاسب وقواعد البيانات',
        comment: 'شرح المهندس ياسين صبري للخوارزميات وقواعد البيانات SQL جعل الامتحان الوزاري في غاية السهولة. حصدت الدرجة النهائية بفضل فهم المنطق والتطبيق العملي المستمر.',
        metric: 'الدرجة النهائية في مادة المعلوماتية 100%',
        badge: 'طالب بكالوريا متميز'
    },
    {
        student: 'يوسف بنعلي',
        role: 'طالب تانية بكالوريا — شعبة العلوم والتكنولوجيا',
        course: 'منهج تانية بكالوريا: الخوارزميات المتقدمة وهياكل البيانات',
        comment: 'المحرر البرمجي التفاعلي ومختبر الأكواد السحابي ساعدني أطبق كل مسألة وخوارزمية فوراً أثناء مشاهدة المحاضرة. طريقة ممتازة تفرق جداً عن الحفظ التقليدي.',
        metric: 'المركز الأول على مستوى الدفعة',
        badge: 'طالب متفوق'
    },
    {
        student: 'سارة العلمي',
        role: 'طالبة أولى بكالوريا — تأسيس علوم وهندسة الحاسب',
        course: 'منهج أولى بكالوريا: مبادئ الخوارزميات والتفكير المنطقي',
        comment: 'تأسست في الخوارزميات ومخططات التدفق مع المهندس ياسين من الصفر. المنهج أصبح ممتعاً جداً وثقتي في حل المسائل المعقدة زادت بشكل كبير.',
        metric: 'تفوق أكاديمي وعملي',
        badge: 'طالبة أولى بكالوريا'
    }
];

function YasynxLogoIcon({ className = "w-10 h-10" }: { className?: string }) {
    return (
        <div className={`relative ${className} rounded-xl bg-gradient-to-b from-[#18181B] to-[#0A0A0C] border border-white/15 flex items-center justify-center shadow-md overflow-hidden group-hover:border-[#2563EB] group-hover:shadow-[0_0_18px_rgba(37,99,235,0.45)] transition-all duration-300 flex-shrink-0`}>
            {/* Subtle ambient glow aura */}
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-600/25 via-transparent to-cyan-400/20 pointer-events-none" />
            
            {/* Ultra-Crisp Precision Monogram */}
            <div className="relative z-10 flex items-center font-black tracking-[-0.08em] text-[15px] leading-none select-none">
                <span className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">Y</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#38BDF8] to-[#2563EB]">X</span>
            </div>

            {/* Glowing bottom neon accent micro-line */}
            <div className="absolute bottom-0 inset-x-2 h-[2px] bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent opacity-90" />
        </div>
    );
}

export default function YassinLabsLandingPage({ subdomain, tenant }: { subdomain: string; tenant: any }) {
    const [theme, setTheme] = useState<'dark' | 'light'>('dark');
    const [scrolled, setScrolled] = useState(false);
    const [activePillar, setActivePillar] = useState<'learn' | 'practice' | 'build' | 'grow'>('build');
    const [activeProjectTab, setActiveProjectTab] = useState(0);
    const [activeCourseCategory, setActiveCourseCategory] = useState('All');
    const [activeTechCategory, setActiveTechCategory] = useState(0);
    const [activeSnippet, setActiveSnippet] = useState<'rust' | 'go' | 'nextjs' | 'ai'>('nextjs');
    const [copied, setCopied] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [courses, setCourses] = useState<any[]>(tenant?.courses || []);
    const [isLoadingCourses, setIsLoadingCourses] = useState<boolean>(true);

    useEffect(() => {
        if (tenant?.id) {
            fetchAPI(`/courses?tenantId=${tenant.id}`)
                .then((data: any) => {
                    if (Array.isArray(data)) {
                        const published = data.filter((c: any) => c.isPublished !== false);
                        setCourses(published);
                    }
                    setIsLoadingCourses(false);
                })
                .catch(() => {
                    if (tenant?.courses) setCourses(tenant.courses);
                    setIsLoadingCourses(false);
                });
        } else {
            setCourses(tenant?.courses || []);
            setIsLoadingCourses(false);
        }
    }, [tenant?.id, tenant?.courses]);

    const [currentUser, setCurrentUser] = useState<any>(null);

    useEffect(() => {
        const syncAuth = () => {
            const token = getStoredToken();
            const user = getStoredUser();
            if (token && user) {
                setCurrentUser(user);
            } else {
                setCurrentUser(null);
            }
        };
        syncAuth();
        window.addEventListener('authChanged', syncAuth);
        return () => window.removeEventListener('authChanged', syncAuth);
    }, []);

    useEffect(() => {
        const saved = typeof window !== 'undefined' ? localStorage.getItem('yasynx_theme') as 'dark' | 'light' | null : null;
        if (saved) {
            setTheme(saved);
        }
    }, []);

    const toggleTheme = () => {
        const next = theme === 'dark' ? 'light' : 'dark';
        setTheme(next);
        if (typeof window !== 'undefined') {
            localStorage.setItem('yasynx_theme', next);
        }
    };

    const isDark = theme === 'dark';

    // ── Headline Typewriter Effect ──
    const [headlineIndex, setHeadlineIndex] = useState(0);
    const [subIndex, setSubIndex] = useState(0);
    const [isDeleting, setIsDeleting] = useState(false);
    const [typedHeadline, setTypedHeadline] = useState('');

    const headlinePhrases = [
        'a Baccalaureate Pioneer.',
        'an Exam Top Scorer.',
        'a Future Engineer.',
        'a Code Architect.',
        'a High Achiever.'
    ];

    useEffect(() => {
        const currentPhrase = headlinePhrases[headlineIndex];
        if (!isDeleting && subIndex <= currentPhrase.length) {
            setTypedHeadline(currentPhrase.substring(0, subIndex));
            const timeout = setTimeout(() => {
                setSubIndex(prev => prev + 1);
            }, subIndex === currentPhrase.length ? 2400 : 70);
            return () => clearTimeout(timeout);
        }

        if (!isDeleting && subIndex > currentPhrase.length) {
            const timeout = setTimeout(() => {
                setIsDeleting(true);
            }, 1800);
            return () => clearTimeout(timeout);
        }

        if (isDeleting && subIndex >= 0) {
            setTypedHeadline(currentPhrase.substring(0, subIndex));
            const timeout = setTimeout(() => {
                setSubIndex(prev => prev - 1);
            }, 35);
            return () => clearTimeout(timeout);
        }

        if (isDeleting && subIndex < 0) {
            setIsDeleting(false);
            setHeadlineIndex(prev => (prev + 1) % headlinePhrases.length);
            setSubIndex(0);
        }
    }, [subIndex, isDeleting, headlineIndex]);

    // ── Top Badge Typewriter Effect ──
    const [badgeIndex, setBadgeIndex] = useState(0);
    const [badgeSubIndex, setBadgeSubIndex] = useState(0);
    const [badgeIsDeleting, setBadgeIsDeleting] = useState(false);
    const [typedBadge, setTypedBadge] = useState('');

    const badgePhrases = [
        'YASYNX // أكاديمية علوم الحاسب ومنهج البكالوريا',
        'YASYNX // تحت إشراف المهندس ياسين صبري · مهندس نظم',
        'YASYNX // أولى بكالوريا · تانية بكالوريا · تالتة بكالوريا',
        'YASYNX // فهم عميق → تدريب عملي → تفوق في الامتحانات'
    ];

    useEffect(() => {
        const current = badgePhrases[badgeIndex];
        if (!badgeIsDeleting && badgeSubIndex <= current.length) {
            setTypedBadge(current.substring(0, badgeSubIndex));
            const timeout = setTimeout(() => {
                setBadgeSubIndex(prev => prev + 1);
            }, badgeSubIndex === current.length ? 2800 : 45);
            return () => clearTimeout(timeout);
        }

        if (!badgeIsDeleting && badgeSubIndex > current.length) {
            const timeout = setTimeout(() => {
                setBadgeIsDeleting(true);
            }, 2000);
            return () => clearTimeout(timeout);
        }

        if (badgeIsDeleting && badgeSubIndex >= 0) {
            setTypedBadge(current.substring(0, badgeSubIndex));
            const timeout = setTimeout(() => {
                setBadgeSubIndex(prev => prev - 1);
            }, 25);
            return () => clearTimeout(timeout);
        }

        if (badgeIsDeleting && badgeSubIndex < 0) {
            setBadgeIsDeleting(false);
            setBadgeIndex(prev => (prev + 1) % badgePhrases.length);
            setBadgeSubIndex(0);
        }
    }, [badgeSubIndex, badgeIsDeleting, badgeIndex]);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 30);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleCopyCode = () => {
        navigator.clipboard.writeText(STACK_CODE_SNIPPETS[activeSnippet].code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const filteredCourses = courses.filter((c: any) => {
        if (activeCourseCategory === 'All') return true;
        const cat = (c.category || c.gradeLevel || c.subject || '').toLowerCase();
        const title = (c.title || '').toLowerCase();
        const search = activeCourseCategory.toLowerCase();
        return cat.includes(search) || title.includes(search);
    });

    const activeSub = subdomain || 'yasynx';

    return (
        <div className={`min-h-screen font-sans antialiased transition-colors duration-300 selection:bg-[#2563EB] selection:text-white ${
            isDark ? 'dark bg-[#080808] text-[#F3F4F6]' : 'bg-[#F7F7F5] text-[#111111]'
        }`} dir="ltr">
            
            {/* ─── 1. Navigation ─── */}
            <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
                scrolled 
                    ? (isDark ? 'bg-[#080808]/90 backdrop-blur-md border-b border-white/10 py-3.5 shadow-[0_10px_30px_rgba(0,0,0,0.5)]' : 'bg-[#F7F7F5]/85 backdrop-blur-md border-b border-[#E5E5E2] py-3.5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]') 
                    : 'bg-transparent py-5'
            }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
                    
                    {/* Platform Logo */}
                    <Link href="/" className="flex items-center gap-3 group">
                        <YasynxLogoIcon className="w-10 h-10" />
                        <div className="flex flex-col text-left">
                            <span className={`text-base font-bold tracking-tight flex items-center gap-1.5 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                YASYNX
                                <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                            </span>
                            <span className={`text-[10px] font-medium tracking-wide uppercase ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Engineering Academy</span>
                        </div>
                    </Link>

                    {/* Navigation Links */}
                    <nav className="hidden md:flex items-center gap-8">
                        <a href="#courses" className={`text-sm font-medium transition-colors ${isDark ? 'text-gray-300 hover:text-white' : 'text-[#666666] hover:text-[#111111]'}`}>Courses</a>
                        <a href="#learning-paths" className={`text-sm font-medium transition-colors ${isDark ? 'text-gray-300 hover:text-white' : 'text-[#666666] hover:text-[#111111]'}`}>Learning Paths</a>
                        <a href="#projects" className={`text-sm font-medium transition-colors ${isDark ? 'text-gray-300 hover:text-white' : 'text-[#666666] hover:text-[#111111]'}`}>Projects</a>
                        <a href="#experience" className={`text-sm font-medium transition-colors ${isDark ? 'text-gray-300 hover:text-white' : 'text-[#666666] hover:text-[#111111]'}`}>Experience</a>
                        <a href="#about-yasseen" className={`text-sm font-medium transition-colors ${isDark ? 'text-gray-300 hover:text-white' : 'text-[#666666] hover:text-[#111111]'}`}>About Yasseen</a>
                        <a href="#code-lab" className={`text-sm font-medium transition-colors ${isDark ? 'text-gray-300 hover:text-white' : 'text-[#666666] hover:text-[#111111]'}`}>Systems Lab</a>
                        <a href="#reviews" className={`text-sm font-medium transition-colors ${isDark ? 'text-gray-300 hover:text-white' : 'text-[#666666] hover:text-[#111111]'}`}>Outcomes</a>
                    </nav>

                    {/* Action Buttons & Theme Switcher */}
                    <div className="flex items-center gap-3">
                        
                        {/* Theme Toggle Button */}
                        <button
                            onClick={toggleTheme}
                            aria-label="Toggle Light and Dark Mode"
                            className={`p-2.5 rounded-full border transition-all duration-200 ${
                                isDark 
                                    ? 'bg-[#141414] border-white/15 text-amber-400 hover:bg-[#1E1E1E] shadow-inner' 
                                    : 'bg-[#FFFFFF] border-[#E5E5E2] text-slate-700 hover:bg-[#F2F2EF] shadow-2xs'
                            }`}
                        >
                            {isDark ? <Sun size={16} /> : <Moon size={16} />}
                        </button>

                        {currentUser ? (
                            <div className="flex items-center gap-3">
                                <Link
                                    href={getDashboardUrlForUser(currentUser)}
                                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-500 transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5"
                                >
                                    <span>لوحة التحكم</span>
                                    <ArrowRight size={15} />
                                </Link>
                                <button
                                    onClick={() => clearAuthSession()}
                                    className={`hidden sm:inline-flex text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                                        isDark ? 'text-red-400 border-red-500/20 hover:bg-red-500/10' : 'text-red-600 border-red-200 hover:bg-red-50'
                                    }`}
                                >
                                    خروج
                                </button>
                            </div>
                        ) : (
                            <>
                                <Link 
                                    href="/login" 
                                    className={`hidden sm:inline-flex text-sm font-semibold px-4 py-2 transition-colors ${
                                        isDark ? 'text-gray-200 hover:text-blue-400' : 'text-[#111111] hover:text-[#2563EB]'
                                    }`}
                                >
                                    Log in
                                </Link>
                                
                                <Link 
                                    href={`/register/student?subdomain=${activeSub}`}
                                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-500 transition-all duration-200 shadow-sm hover:shadow-md hover:-translate-y-0.5"
                                >
                                    <span>Get Started</span>
                                    <ArrowRight size={15} />
                                </Link>
                            </>
                        )}

                        {/* Mobile Menu Button */}
                        <button 
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className={`md:hidden p-2 rounded-lg ${isDark ? 'text-white hover:bg-white/5' : 'text-[#111111] hover:bg-black/5'}`}
                            aria-label="Toggle menu"
                        >
                            <div className="w-5 h-4 flex flex-col justify-between">
                                <span className={`w-full h-0.5 transition-transform ${isDark ? 'bg-white' : 'bg-[#111111]'} ${mobileMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
                                <span className={`w-full h-0.5 transition-opacity ${isDark ? 'bg-white' : 'bg-[#111111]'} ${mobileMenuOpen ? 'opacity-0' : ''}`} />
                                <span className={`w-full h-0.5 transition-transform ${isDark ? 'bg-white' : 'bg-[#111111]'} ${mobileMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
                            </div>
                        </button>
                    </div>
                </div>

                {/* Mobile Dropdown */}
                <AnimatePresence>
                    {mobileMenuOpen && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className={`md:hidden border-b px-6 py-6 shadow-xl ${
                                isDark ? 'bg-[#0E0E10] border-white/10 text-white' : 'bg-[#FFFFFF] border-[#E5E5E2] text-[#111111]'
                            }`}
                        >
                            <div className="flex flex-col gap-4 text-left">
                                <a href="#courses" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">Courses</a>
                                <a href="#learning-paths" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">Learning Paths</a>
                                <a href="#projects" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">Projects</a>
                                <a href="#experience" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">Experience</a>
                                <a href="#about-yasseen" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">About Yasseen Sabry</a>
                                <a href="#code-lab" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">Systems Lab</a>
                                <a href="#reviews" onClick={() => setMobileMenuOpen(false)} className="text-base font-semibold py-1">Outcomes</a>
                                
                                <div className="pt-4 border-t border-current/10 flex flex-col gap-3">
                                    <div className="flex items-center justify-between py-1">
                                        <span className="text-sm font-semibold">Appearance</span>
                                        <button
                                            onClick={toggleTheme}
                                            className="px-3 py-1.5 rounded-lg border border-current/20 text-xs font-bold flex items-center gap-1.5"
                                        >
                                            {isDark ? <Sun size={14} /> : <Moon size={14} />}
                                            <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
                                        </button>
                                    </div>
                                    {currentUser ? (
                                        <>
                                            <Link href={getDashboardUrlForUser(currentUser)} onClick={() => setMobileMenuOpen(false)} className="text-sm font-semibold text-center py-2.5 rounded-lg bg-[#2563EB] text-white">لوحة التحكم</Link>
                                            <button onClick={() => { clearAuthSession(); setMobileMenuOpen(false); }} className="text-sm font-semibold text-center py-2.5 rounded-lg border border-red-500/20 text-red-500">تسجيل الخروج</button>
                                        </>
                                    ) : (
                                        <>
                                            <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="text-sm font-semibold text-center py-2.5 rounded-lg border border-current/20">Log in</Link>
                                            <Link href={`/register/student?subdomain=${activeSub}`} onClick={() => setMobileMenuOpen(false)} className="text-sm font-semibold text-center py-2.5 rounded-lg bg-[#2563EB] text-white">Join Academy</Link>
                                        </>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>

            {/* ─── 2. Hero Section (World-Class Executive Composition & Kinetic HUD) ─── */}
            <section className="relative pt-36 sm:pt-44 pb-20 lg:pb-32 overflow-hidden">
                {/* Background Ambient Aura & Subtle Grid */}
                <div className={`absolute inset-0 pointer-events-none ${
                    isDark 
                        ? 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(37,99,235,0.15),rgba(0,0,0,0))]' 
                        : 'bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(37,99,235,0.08),rgba(255,255,255,0))]'
                }`} />
                <div className={`absolute inset-0 [background-size:24px_24px] pointer-events-none ${
                    isDark 
                        ? 'bg-[radial-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] opacity-60' 
                        : 'bg-[radial-gradient(#E5E5E2_1px,transparent_1px)] opacity-40'
                }`} />
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
                        
                        {/* Left Column: Editorial Headline & Copy */}
                        <div className="lg:col-span-7 text-left">
                            {/* Animated Typewriter Hero Badge */}
                            <motion.div 
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                                className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-full backdrop-blur-md text-xs font-semibold mb-6 shadow-xs group border ${
                                    isDark 
                                        ? 'bg-[#141416]/90 border-white/15 text-white' 
                                        : 'bg-[#FFFFFF]/90 border-[#E5E5E2] text-[#111111]'
                                }`}
                            >
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2563EB] opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563EB]" />
                                </span>
                                <span className={`font-mono tracking-tight min-h-[16px] flex items-center ${isDark ? 'text-gray-200' : 'text-[#111111]'}`}>
                                    {typedBadge}
                                    <span className="inline-block w-[2px] h-3 bg-[#2563EB] ml-1 animate-pulse" />
                                </span>
                            </motion.div>

                            {/* Headline with Kinetic Typewriter Reveal */}
                            <motion.h1 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.1 }}
                                className={`text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.08] mb-6 min-h-[2.2em] sm:min-h-[2.1em] ${
                                    isDark ? 'text-white' : 'text-[#111111]'
                                }`}
                            >
                                Learn to build.<br />
                                <span className={isDark ? 'text-white' : 'text-[#111111]'}>Build to become </span>
                                <span className="text-[#2563EB] inline-block transition-all">
                                    {typedHeadline}
                                    <span className="inline-block w-[3px] sm:w-[4px] h-[0.85em] bg-[#2563EB] ml-1 sm:ml-2 align-middle animate-pulse" />
                                </span>
                            </motion.h1>

                            <motion.p 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.2 }}
                                className={`text-lg sm:text-xl leading-relaxed mb-8 max-w-2xl font-normal ${
                                    isDark ? 'text-gray-400' : 'text-[#666666]'
                                }`}
                            >
                                Master modern programming through structured learning, production architecture, and an elite engineering experience designed around your growth from writing code to engineering scalable systems.
                            </motion.p>

                            {/* Hero CTAs */}
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6, delay: 0.3 }}
                                className="flex flex-wrap items-center gap-4 mb-10"
                            >
                                <Link 
                                    href={`/register/student?subdomain=${activeSub}`}
                                    className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#2563EB] text-white text-base font-semibold hover:bg-blue-500 transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                                >
                                    <span>Start Learning</span>
                                    <ArrowRight size={17} />
                                </Link>

                                <a 
                                    href="#about-yasseen"
                                    className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full border text-base font-semibold transition-all duration-200 shadow-xs ${
                                        isDark 
                                            ? 'bg-[#141416] border-white/15 text-white hover:bg-[#1E1E22]' 
                                            : 'bg-[#FFFFFF] border-[#E5E5E2] text-[#111111] hover:bg-[#F2F2EF]'
                                    }`}
                                >
                                    About Instructor
                                </a>
                            </motion.div>

                            {/* Social Proof Line */}
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.6, delay: 0.4 }}
                                className="flex items-center gap-4 pt-2"
                            >
                                <div className="flex items-center gap-1.5">
                                    <div className="flex text-amber-400">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={15} fill="currentColor" />
                                        ))}
                                    </div>
                                    <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>4.98 / 5 Rating</span>
                                    <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>· 10,000+ developers are already learning with Yasseen Sabry</span>
                                </div>
                            </motion.div>
                        </div>

                        {/* Right Column: World-Class Organic Executive Centerpiece */}
                        <div className="lg:col-span-5 flex justify-center lg:justify-end">
                            <motion.div 
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className="relative w-full max-w-[420px]"
                            >
                                {/* Multi-Layered Atmospheric Ambient Glows */}
                                <div className="absolute -top-10 -right-10 w-72 h-72 bg-[#2563EB]/25 rounded-full blur-3xl pointer-events-none -z-10" />
                                <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-sky-500/20 rounded-full blur-3xl pointer-events-none -z-10" />

                                {/* Organic Portrait Stage */}
                                <div className="relative group">
                                    
                                    {/* Portrait Canvas with Soft Drop Shadows */}
                                    <div className={`relative rounded-3xl overflow-hidden bg-linear-to-b from-[#1E293B] to-[#0F172A] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.4)] border ${
                                        isDark ? 'border-white/15' : 'border-[#E5E5E2]/80'
                                    }`}>
                                        <img 
                                            src="/yassin-developer.png" 
                                            alt="Eng. Yasseen Sabry Elawamy - Lead Systems Architect & Educator" 
                                            className="w-full h-auto object-cover object-center transform transition-transform duration-700 group-hover:scale-105"
                                        />
                                        
                                        {/* Subtle Vignette & Gradient Shading */}
                                        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-transparent pointer-events-none" />

                                        {/* Integrated Base Identity Plaque */}
                                        <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 text-white text-left">
                                            <div className="flex items-center justify-between gap-2 mb-1">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">YASSEEN SABRY ELAWAMY</h3>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                                                </div>
                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 border border-white/20 font-mono text-gray-300">
                                                    Founder
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-300 font-medium">
                                                المهندس ياسين صبري العوامي · Lead Systems Architect
                                            </p>
                                        </div>
                                    </div>

                                    {/* ─── Floating Telemetry HUD Chips (3D Spatial Layering) ─── */}
                                    
                                    {/* 1. Top-Left Floating Badge */}
                                    <motion.div 
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.6, delay: 0.5 }}
                                        className={`absolute -top-4 -left-4 sm:-left-6 backdrop-blur-md px-3.5 py-2 rounded-2xl border shadow-lg flex items-center gap-2.5 text-left z-20 ${
                                            isDark 
                                                ? 'bg-[#141416]/95 border-white/15 text-white' 
                                                : 'bg-white/95 border-[#E5E5E2] text-[#111111]'
                                        }`}
                                    >
                                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                                        <div>
                                            <span className={`block text-[11px] font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Systems Architect</span>
                                            <span className={`block text-[9px] font-mono ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Live In Production</span>
                                        </div>
                                    </motion.div>

                                    {/* 2. Top-Right Floating Tech Chip */}
                                    <motion.div 
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ duration: 0.6, delay: 0.6 }}
                                        className="absolute top-10 -right-4 sm:-right-6 bg-[#111111]/95 text-white backdrop-blur-md px-3.5 py-2 rounded-2xl border border-white/15 shadow-xl flex items-center gap-2 text-left z-20"
                                    >
                                        <Zap size={14} className="text-[#2563EB] fill-[#2563EB]" />
                                        <div>
                                            <span className="block text-[11px] font-bold text-white">0.12ms Latency</span>
                                            <span className="block text-[9px] text-gray-400 font-mono">Rust · Go · TS</span>
                                        </div>
                                    </motion.div>

                                    {/* 3. Bottom-Right Floating Outcome Pill */}
                                    <motion.div 
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.6, delay: 0.7 }}
                                        className={`absolute -bottom-4 -right-2 sm:-right-4 backdrop-blur-md px-4 py-2.5 rounded-2xl border shadow-lg flex items-center gap-3 text-left z-20 ${
                                            isDark 
                                                ? 'bg-[#141416]/95 border-white/15 text-white' 
                                                : 'bg-white/95 border-[#E5E5E2] text-[#111111]'
                                        }`}
                                    >
                                        <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-[#3B82F6] flex items-center justify-center font-bold text-xs">
                                            10K+
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-1">
                                                <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Engineers Mentored</span>
                                                <CheckCircle2 size={13} className="text-emerald-400" />
                                            </div>
                                            <span className={`text-[10px] font-medium ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>95% Industry Placement</span>
                                        </div>
                                    </motion.div>

                                </div>
                            </motion.div>
                        </div>

                    </div>

                    {/* ─── State-of-the-Art Architecture Bento & Core Engineering Standards ─── */}
                    <div className={`mt-16 sm:mt-24 pt-12 border-t ${isDark ? 'border-white/10' : 'border-[#E5E5E2]/80'}`}>
                        
                        {/* Section Header */}
                        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 text-left">
                            <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                                    Architectural Standards & Methodology
                                </span>
                                <h3 className={`text-2xl sm:text-3xl font-black tracking-tight mt-1 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                    How You Engineer at YASYNX.
                                </h3>
                            </div>
                            <p className={`text-xs font-medium max-w-md ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                Every track is built around real enterprise codebases, memory optimization, and strict production code reviews.
                            </p>
                        </div>

                        {/* 3-Column Bento Architecture Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left">
                            
                            {/* Bento Card 1 */}
                            <motion.div 
                                whileHover={{ y: -4 }}
                                transition={{ duration: 0.2 }}
                                className={`rounded-2xl p-6 transition-all flex flex-col justify-between border ${
                                    isDark 
                                        ? 'bg-[#121214] border-white/10 text-white hover:border-[#2563EB] shadow-none' 
                                        : 'bg-[#FFFFFF] border-[#E5E5E2] text-[#111111] hover:border-[#2563EB] shadow-xs hover:shadow-md'
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-[#3B82F6] flex items-center justify-center font-bold">
                                            <Cpu size={20} />
                                        </div>
                                        <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 font-bold border border-blue-500/20">
                                            0.12ms Latency
                                        </span>
                                    </div>
                                    <h4 className={`text-base font-bold mb-2 ${isDark ? 'text-white' : 'text-[#111111]'}`}>High-Performance Systems</h4>
                                    <p className={`text-xs leading-relaxed mb-4 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                        Engineer zero-allocation pipelines, asynchronous workers, and high-concurrency socket brokers using Rust and Go.
                                    </p>
                                </div>
                                <div className={`pt-3 border-t flex items-center justify-between text-[11px] font-mono ${
                                    isDark ? 'border-white/10 text-gray-400' : 'border-[#E5E5E2] text-[#666666]'
                                }`}>
                                    <span>Rust Tokio & Go Channels</span>
                                    <span className="text-emerald-400 font-bold">50K Sockets</span>
                                </div>
                            </motion.div>

                            {/* Bento Card 2 */}
                            <motion.div 
                                whileHover={{ y: -4 }}
                                transition={{ duration: 0.2 }}
                                className={`rounded-2xl p-6 transition-all flex flex-col justify-between border ${
                                    isDark 
                                        ? 'bg-[#121214] border-white/10 text-white hover:border-[#2563EB] shadow-none' 
                                        : 'bg-[#FFFFFF] border-[#E5E5E2] text-[#111111] hover:border-[#2563EB] shadow-xs hover:shadow-md'
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold">
                                            <Layers size={20} />
                                        </div>
                                        <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20">
                                            ACID & Invalidation
                                        </span>
                                    </div>
                                    <h4 className={`text-base font-bold mb-2 ${isDark ? 'text-white' : 'text-[#111111]'}`}>Enterprise SaaS Architecture</h4>
                                    <p className={`text-xs leading-relaxed mb-4 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                        Master Next.js 15 App Router, Server Actions, multi-tenant databases with PostgreSQL, and cache-aside with Redis.
                                    </p>
                                </div>
                                <div className={`pt-3 border-t flex items-center justify-between text-[11px] font-mono ${
                                    isDark ? 'border-white/10 text-gray-400' : 'border-[#E5E5E2] text-[#666666]'
                                }`}>
                                    <span>Next.js 15 · Postgres · Redis</span>
                                    <span className="text-[#3B82F6] font-bold">Edge Ready</span>
                                </div>
                            </motion.div>

                            {/* Bento Card 3 */}
                            <motion.div 
                                whileHover={{ y: -4 }}
                                transition={{ duration: 0.2 }}
                                className={`rounded-2xl p-6 shadow-sm flex flex-col justify-between border ${
                                    isDark 
                                        ? 'bg-linear-to-br from-[#121214] to-[#1A1A22] border-white/10 text-white' 
                                        : 'bg-linear-to-br from-[#111111] to-[#1E293B] text-white'
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center font-bold">
                                            <GitPullRequest size={20} className="text-emerald-400" />
                                        </div>
                                        <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20 flex items-center gap-1">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                            Merged to Main
                                        </span>
                                    </div>
                                    <h4 className="text-base font-bold text-white mb-2">1-on-1 Code & System Reviews</h4>
                                    <p className="text-xs text-gray-300 leading-relaxed mb-4">
                                        Every major capstone project receives direct code reviews from Yasseen Sabry to eliminate race conditions and security leaks.
                                    </p>
                                </div>
                                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-gray-400">
                                    <span>Mentor: Yasseen Sabry</span>
                                    <span className="text-emerald-400 font-bold">100% Quality Standard</span>
                                </div>
                            </motion.div>

                        </div>

                        {/* Interactive Technology Pill Matrix Bar */}
                        <div className={`mt-8 p-4 rounded-2xl border flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-left ${
                            isDark ? 'bg-[#121214] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2] shadow-2xs'
                        }`}>
                            <div className={`flex items-center gap-2 text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                                <span>Core Tech Stack:</span>
                            </div>
                            
                            <div className="flex flex-wrap items-center gap-2">
                                {[
                                    { name: 'TypeScript', tag: 'v5.6' },
                                    { name: 'Next.js 15', tag: 'App Router' },
                                    { name: 'React 19', tag: 'Server Actions' },
                                    { name: 'Rust', tag: 'Tokio Async' },
                                    { name: 'Go', tag: 'Concurrency' },
                                    { name: 'PostgreSQL', tag: 'ACID' },
                                    { name: 'Redis', tag: 'Sub-ms Cache' },
                                    { name: 'Docker', tag: 'OCI Containers' },
                                ].map((tech) => (
                                    <span 
                                        key={tech.name}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                                            isDark 
                                                ? 'bg-[#18181C] border-white/10 text-gray-200 hover:border-blue-500' 
                                                : 'bg-[#FAFAF9] border-[#E5E5E2] text-[#111111] hover:border-[#2563EB]'
                                        }`}
                                    >
                                        <span>{tech.name}</span>
                                        <span className="text-[10px] text-[#3B82F6] font-mono font-normal">[{tech.tag}]</span>
                                    </span>
                                ))}
                            </div>
                        </div>

                    </div>

                </div>
            </section>

            {/* ─── 3. Trust / Statistics Section (Minimal, Clean) ─── */}
            <section className={`py-16 border-y ${isDark ? 'bg-[#0E0E10] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2]'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className={`grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 divide-y md:divide-y-0 md:divide-x ${isDark ? 'divide-white/10' : 'divide-[#E5E5E2]'}`}>
                        
                        <div className="pt-4 md:pt-0 text-left">
                            <span className={`text-4xl sm:text-5xl font-black tracking-tight ${isDark ? 'text-white' : 'text-[#111111]'}`}>10K+</span>
                            <h3 className={`text-sm font-bold mt-2 ${isDark ? 'text-white' : 'text-[#111111]'}`}>Engineers Mentored</h3>
                            <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Guided through real-world software architecture.</p>
                        </div>

                        <div className="pt-4 md:pt-0 md:pl-8 lg:pl-12 text-left">
                            <span className={`text-4xl sm:text-5xl font-black tracking-tight ${isDark ? 'text-white' : 'text-[#111111]'}`}>50+</span>
                            <h3 className={`text-sm font-bold mt-2 ${isDark ? 'text-white' : 'text-[#111111]'}`}>Production Modules</h3>
                            <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Curriculums mapped to modern tech company standards.</p>
                        </div>

                        <div className="pt-4 md:pt-0 md:pl-8 lg:pl-12 text-left">
                            <span className={`text-4xl sm:text-5xl font-black tracking-tight ${isDark ? 'text-white' : 'text-[#111111]'}`}>100+</span>
                            <h3 className={`text-sm font-bold mt-2 ${isDark ? 'text-white' : 'text-[#111111]'}`}>Real Projects</h3>
                            <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Portfolio projects built for real deployment.</p>
                        </div>

                        <div className="pt-4 md:pt-0 md:pl-8 lg:pl-12 text-left">
                            <span className={`text-4xl sm:text-5xl font-black tracking-tight ${isDark ? 'text-white' : 'text-[#111111]'}`}>95%</span>
                            <h3 className={`text-sm font-bold mt-2 ${isDark ? 'text-white' : 'text-[#111111]'}`}>Completion Satisfaction</h3>
                            <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Verified positive feedback and career outcomes.</p>
                        </div>

                    </div>
                </div>
            </section>

            {/* ─── 4. Learning Paths ("اختر مسارك الأكاديمي والبرمجي") ─── */}
            <section id="learning-paths" className={`py-24 sm:py-32 ${isDark ? 'bg-[#080808]' : 'bg-[#F7F7F5]'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    {/* Header */}
                    <div className="max-w-2xl text-left mb-16 sm:mb-20">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Baccalaureate Learning Paths</span>
                        <h2 className={`text-4xl sm:text-5xl font-black tracking-tight mt-2 mb-4 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                            اختر مسارك الأكاديمي والبرمجي
                        </h2>
                        <p className={`text-lg leading-relaxed ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                            خارطة طريق مدروسة خطوة بخطوة من استيعاب أساسيات المنهج الوزاري إلى بناء الخوارزميات المتقدمة والتفوق في الامتحانات الرسمية.
                        </p>
                    </div>

                    {/* Editorial Learning Path Blocks */}
                    <div className="space-y-6">
                        {LEARNING_PATHS.map((path) => (
                            <div 
                                key={path.number}
                                className={`group relative rounded-3xl border p-8 lg:p-10 transition-all duration-300 text-left ${
                                    isDark 
                                        ? 'bg-[#121214] border-white/10 hover:border-[#2563EB] shadow-none' 
                                        : 'bg-[#FFFFFF] border-[#E5E5E2] hover:border-[#111111] hover:shadow-[0_10px_30px_rgba(0,0,0,0.04)]'
                                }`}
                            >
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                                    
                                    {/* Number & Primary Title */}
                                    <div className="lg:col-span-4 flex items-start gap-6 text-left">
                                        <span className={`text-3xl sm:text-4xl font-black transition-colors font-mono ${
                                            isDark ? 'text-zinc-700 group-hover:text-[#2563EB]' : 'text-[#E5E5E2] group-hover:text-[#2563EB]'
                                        }`}>
                                            {path.number}
                                        </span>
                                        <div>
                                            <h3 className={`text-2xl font-bold transition-colors ${
                                                isDark ? 'text-white group-hover:text-[#2563EB]' : 'text-[#111111] group-hover:text-[#2563EB]'
                                            }`}>
                                                {path.title}
                                            </h3>
                                            <p className={`text-xs font-semibold mt-1 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                                {path.subtitle}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Description & Highlight */}
                                    <div className="lg:col-span-5 text-left">
                                        <p className={`text-sm leading-relaxed mb-4 ${isDark ? 'text-gray-300' : 'text-[#444444]'}`}>
                                            {path.description}
                                        </p>
                                        
                                        {/* Technology Tags */}
                                        <div className="flex flex-wrap gap-1.5">
                                            {path.tags.map((tag) => (
                                                <span 
                                                    key={tag} 
                                                    className={`px-2.5 py-1 rounded-md border text-xs font-medium ${
                                                        isDark ? 'bg-[#18181C] border-white/10 text-gray-300' : 'bg-[#F7F7F5] border-[#E5E5E2] text-[#444444]'
                                                    }`}
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Metrics & Action Arrow */}
                                    <div className={`lg:col-span-3 flex lg:flex-col items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 ${
                                        isDark ? 'border-white/10' : 'border-[#E5E5E2]'
                                    }`}>
                                        <div className="text-left lg:text-right">
                                            <span className={`block text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>{path.duration}</span>
                                            <span className={`block text-xs ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>{path.projects}</span>
                                        </div>

                                        <a 
                                            href="#courses"
                                            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-xs ${
                                                isDark 
                                                    ? 'bg-[#18181C] text-white group-hover:bg-[#2563EB] group-hover:text-white' 
                                                    : 'bg-[#F7F7F5] text-[#111111] group-hover:bg-[#111111] group-hover:text-white'
                                            }`}
                                            aria-label={`View ${path.title}`}
                                        >
                                            <ArrowRight size={18} className="group-hover:translate-x-0.5 transition-transform" />
                                        </a>
                                    </div>

                                </div>
                            </div>
                        ))}
                    </div>

                </div>
            </section>

            {/* ─── 5. Featured Courses ("منهج البكالوريا وتأسيس علوم الحاسب") ─── */}
            <section id="courses" className={`py-24 sm:py-32 border-t ${isDark ? 'bg-[#0E0E10] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2]'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    {/* Section Header with Category Filtering */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                        <div className="text-left max-w-xl">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Baccalaureate Computer Science & Engineering</span>
                            <h2 className={`text-4xl sm:text-5xl font-black tracking-tight mt-2 mb-3 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                منهج البكالوريا وهندسة البرمجيات
                            </h2>
                            <p className={`text-base leading-relaxed ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                شرح تطبيقي متكامل لمقررات البكالوريا (أولى، تانية، وتالتة بكالوريا) مع المهندس ياسين صبري: استيعاب المفاهيم النظرية، حل المسائل الوزارية، وبناء فكر برمجي هندسي حقيقي.
                            </p>
                        </div>

                        {/* Filter Tabs */}
                        <div className="flex flex-wrap gap-2">
                            {['All', 'أولى بكالوريا', 'تانية بكالوريا', 'تالتة بكالوريا', 'مراجعات وامتحانات', 'الخوارزميات والبرمجة', 'أمن الويب'].map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCourseCategory(cat)}
                                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all border ${
                                        activeCourseCategory === cat
                                            ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                                            : (isDark 
                                                ? 'bg-[#18181C] text-gray-400 hover:text-white border-white/10' 
                                                : 'bg-[#F7F7F5] text-[#666666] hover:text-[#111111] border-[#E5E5E2]')
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Course Cards Grid or Dynamic Real State */}
                    {isLoadingCourses ? (
                        <div className="py-20 flex flex-col items-center justify-center gap-3">
                            <div className="w-8 h-8 rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin" />
                            <span className="text-xs text-gray-400">جاري تحميل الدورات والمقررات...</span>
                        </div>
                    ) : filteredCourses.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredCourses.map((course: any) => (
                                <div 
                                    key={course.id}
                                    className={`group flex flex-col justify-between rounded-3xl border p-7 transition-all duration-300 text-left ${
                                        isDark 
                                            ? 'bg-[#141416] border-white/10 hover:border-[#2563EB] hover:bg-[#18181C]' 
                                            : 'bg-[#FAFAF9] border-[#E5E5E2] hover:border-[#111111] hover:bg-[#FFFFFF] hover:shadow-[0_12px_32px_rgba(0,0,0,0.05)]'
                                    }`}
                                >
                                    <div>
                                        {/* Top Card Badges */}
                                        <div className="flex items-center justify-between mb-5">
                                            <span className={`text-[11px] font-semibold px-3 py-1 rounded-full border ${
                                                isDark ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-50 text-blue-800 border-blue-200'
                                            }`}>
                                                {course.gradeLevel === 'BAC_1' ? 'أولى بكالوريا' :
                                                 course.gradeLevel === 'BAC_2' ? 'تانية بكالوريا' :
                                                 course.gradeLevel === 'BAC_3' ? 'تالتة بكالوريا' :
                                                 (course.gradeLevel || course.category || 'مقرر دراسي')}
                                            </span>
                                            <span className={`text-xs font-medium flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                                <Star size={13} className="text-amber-400" fill="currentColor" />
                                                5.0
                                            </span>
                                        </div>

                                        {/* Title & Description */}
                                        <h3 className={`text-xl font-bold group-hover:text-[#2563EB] transition-colors mb-3 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                            {course.title}
                                        </h3>
                                        <p className={`text-sm leading-relaxed mb-6 font-normal line-clamp-3 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                            {course.description || 'مقرر دراسي شامل مع التطبيق العملي والمتابعة الدورية.'}
                                        </p>
                                    </div>

                                    <div>
                                        {/* Metadata Details */}
                                        <div className={`grid grid-cols-2 gap-2 py-4 border-y mb-6 text-xs ${
                                            isDark ? 'border-white/10 text-gray-400' : 'border-[#E5E5E2] text-[#666666]'
                                        }`}>
                                            <div>
                                                <span className={`block font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                                    {(course.lessons || []).length} محاضرة
                                                </span>
                                                <span>المحاضرات</span>
                                            </div>
                                            <div>
                                                <span className={`block font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                                    {course.price ? `${course.price} EGP` : 'مجاناً'}
                                                </span>
                                                <span>الاشتراك</span>
                                            </div>
                                        </div>

                                        {/* Instructor & CTA */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-xs font-bold">
                                                    YS
                                                </div>
                                                <div>
                                                    <span className={`block text-[10px] ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>المحاضر</span>
                                                    <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                                        م. ياسين صبري العوامي
                                                    </span>
                                                </div>
                                            </div>

                                            <Link 
                                                href={`/register/student?subdomain=${activeSub}&course=${course.id}`}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2563EB] text-white text-xs font-semibold hover:bg-blue-500 transition-colors shadow-xs"
                                            >
                                                <span>انضم الآن</span>
                                                <ChevronRight size={14} />
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className={`p-12 sm:p-16 rounded-3xl border text-center max-w-2xl mx-auto transition-all ${
                            isDark ? 'bg-[#141416] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'
                        }`}>
                            <div className="w-16 h-16 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center mx-auto mb-5">
                                <BookOpen size={28} />
                            </div>
                            <h3 className={`text-2xl font-bold mb-3 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                المقررات قيد الإعداد والتجهيز للموسم الدراسي
                            </h3>
                            <p className={`text-sm leading-relaxed mb-8 max-w-md mx-auto ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                جاري رفع وتسجيل الدروس التفاعلية والمراجعات الشاملة بإشراف المهندس ياسين صبري العوامي. بادر بإنشاء حسابك لتكون أول من ينضم فور الإطلاق.
                            </p>
                            <Link
                                href={`/register/student?subdomain=${activeSub}`}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-600 transition-all shadow-md"
                            >
                                <span>تسجيل حساب طالب جديد</span>
                                <ArrowRight size={16} />
                            </Link>
                        </div>
                    )}

                </div>
            </section>

            {/* ─── 6. Learning Experience ("Not just courses. A complete learning experience.") ─── */}
            <section id="experience" className={`py-24 sm:py-32 border-t ${isDark ? 'bg-[#080808] border-white/10' : 'bg-[#F7F7F5] border-[#E5E5E2]'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    {/* Header */}
                    <div className="max-w-3xl text-left mb-16 sm:mb-20">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Pedagogy & Methodology</span>
                        <h2 className={`text-4xl sm:text-5xl font-black tracking-tight mt-2 mb-4 leading-tight ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                            Not just courses.<br />
                            A complete learning experience.
                        </h2>
                        <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                            We combined university rigor with real-world engineering speed so you actually become confident building production systems.
                        </p>
                    </div>

                    {/* 4 Pillars Interactive Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        
                        {/* Left: Pillar Selectors */}
                        <div className="lg:col-span-5 space-y-4">
                            {[
                                {
                                    id: 'learn',
                                    title: 'Learn',
                                    subtitle: 'Structured lessons created by experienced engineers.',
                                    details: 'Deep mental models, architectural decision trees, and crystal-clear engineering concepts without useless filler.'
                                },
                                {
                                    id: 'practice',
                                    title: 'Practice',
                                    subtitle: 'Apply every concept through practical exercises.',
                                    details: 'Interactive coding challenges, debugging broken production clusters, and benchmarking performance.'
                                },
                                {
                                    id: 'build',
                                    title: 'Build',
                                    subtitle: 'Create real-world projects instead of following tutorials forever.',
                                    details: 'Architect multi-tenant SaaS platforms, payment gateways, and high-load backend pipelines from zero to production.'
                                },
                                {
                                    id: 'grow',
                                    title: 'Grow',
                                    subtitle: 'Track progress and continuously improve your skills.',
                                    details: 'Detailed instructor code reviews by Yasseen Sabry, personalized career roadmap feedback, and community mentoring.'
                                }
                            ].map((pillar) => (
                                <div
                                    key={pillar.id}
                                    onClick={() => setActivePillar(pillar.id as any)}
                                    className={`p-6 rounded-2xl cursor-pointer transition-all duration-200 text-left border ${
                                        activePillar === pillar.id
                                            ? (isDark ? 'bg-[#141416] border-white/20 shadow-lg' : 'bg-[#FFFFFF] border-[#111111] shadow-[0_4px_20px_rgba(0,0,0,0.04)]')
                                            : (isDark ? 'bg-transparent border-transparent hover:bg-white/5' : 'bg-transparent border-transparent hover:bg-black/3')
                                    }`}
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className={`text-xl font-bold ${activePillar === pillar.id ? 'text-[#2563EB]' : (isDark ? 'text-white' : 'text-[#111111]')}`}>
                                            {pillar.title}
                                        </h3>
                                        {activePillar === pillar.id && (
                                            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                                        )}
                                    </div>
                                    <p className={`text-sm font-semibold mb-1 ${isDark ? 'text-gray-200' : 'text-[#111111]'}`}>
                                        {pillar.subtitle}
                                    </p>
                                    <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                        {pillar.details}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Right: Dynamic Visual Representation */}
                        <div className={`lg:col-span-7 border rounded-3xl p-6 sm:p-8 shadow-sm text-left ${
                            isDark ? 'bg-[#121214] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2]'
                        }`}>
                            {activePillar === 'learn' && (
                                <div>
                                    <div className={`flex items-center justify-between pb-4 mb-6 border-b ${isDark ? 'border-white/10' : 'border-[#E5E5E2]'}`}>
                                        <div className="flex items-center gap-2">
                                            <BookOpen size={18} className="text-[#2563EB]" />
                                            <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Deep Conceptual Mastery</span>
                                        </div>
                                        <span className="text-xs font-mono text-[#666666]">LESSON_VIEWER</span>
                                    </div>
                                    <div className="space-y-4">
                                        <div className={`p-4 rounded-xl border ${isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                            <span className="text-[11px] font-bold text-[#2563EB] uppercase tracking-wider">Concept 01</span>
                                            <h4 className={`text-base font-bold mt-1 mb-2 ${isDark ? 'text-white' : 'text-[#111111]'}`}>How Distributed Systems Handle Eventual Consistency</h4>
                                            <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                                Breaking down vector clocks, conflict-free replicated data types (CRDTs), and quorum consensus models with animated visualizations.
                                            </p>
                                        </div>
                                        <div className={`p-4 rounded-xl border ${isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                            <span className="text-[11px] font-bold text-[#2563EB] uppercase tracking-wider">Concept 02</span>
                                            <h4 className={`text-base font-bold mt-1 mb-2 ${isDark ? 'text-white' : 'text-[#111111]'}`}>Memory Layout & Pointer Mechanics in Rust vs C++</h4>
                                            <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                                Visualizing stack vs heap allocations, borrow checker constraints, and zero-cost abstractions.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activePillar === 'practice' && (
                                <div>
                                    <div className={`flex items-center justify-between pb-4 mb-6 border-b ${isDark ? 'border-white/10' : 'border-[#E5E5E2]'}`}>
                                        <div className="flex items-center gap-2">
                                            <Terminal size={18} className="text-[#2563EB]" />
                                            <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Interactive Debugging Sandbox</span>
                                        </div>
                                        <span className="text-xs font-mono text-emerald-400 font-bold">ALL TESTS PASSING</span>
                                    </div>
                                    <div className="p-4 rounded-xl bg-[#09090B] text-white font-mono text-xs space-y-2 border border-white/10">
                                        <div className="text-gray-400"># Running automated unit & benchmark suite</div>
                                        <div className="text-emerald-400">✓ Test: Concurrent JWT validation (0.4ms)</div>
                                        <div className="text-emerald-400">✓ Test: Database connection pool auto-recovery (1.2ms)</div>
                                        <div className="text-emerald-400">✓ Test: Optimistic UI lock on concurrent edit (0.8ms)</div>
                                        <div className="text-blue-400 pt-2 font-sans font-bold">Result: 100% Code Coverage achieved across 34 assertions.</div>
                                    </div>
                                </div>
                            )}

                            {activePillar === 'build' && (
                                <div>
                                    <div className={`flex items-center justify-between pb-4 mb-6 border-b ${isDark ? 'border-white/10' : 'border-[#E5E5E2]'}`}>
                                        <div className="flex items-center gap-2">
                                            <Boxes size={18} className="text-[#2563EB]" />
                                            <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>End-to-End Startup Architecture</span>
                                        </div>
                                        <span className="text-xs font-mono text-[#666666]">PRODUCTION_DEPLOY</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className={`p-4 rounded-xl border ${isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                            <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>FRONTEND ARCHITECTURE</span>
                                            <h5 className={`font-bold text-sm mt-1 ${isDark ? 'text-white' : 'text-[#111111]'}`}>Next.js 15 App Router</h5>
                                            <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Streaming SSR, Server Actions & Tailwind design system.</p>
                                        </div>
                                        <div className={`p-4 rounded-xl border ${isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                            <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>BACKEND ARCHITECTURE</span>
                                            <h5 className={`font-bold text-sm mt-1 ${isDark ? 'text-white' : 'text-[#111111]'}`}>Go & PostgreSQL Microservices</h5>
                                            <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Connection pooling, Redis cache & Docker staging.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activePillar === 'grow' && (
                                <div>
                                    <div className={`flex items-center justify-between pb-4 mb-6 border-b ${isDark ? 'border-white/10' : 'border-[#E5E5E2]'}`}>
                                        <div className="flex items-center gap-2">
                                            <Trophy size={18} className="text-[#2563EB]" />
                                            <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Mentorship & Code Reviews</span>
                                        </div>
                                        <span className="text-xs font-mono text-[#2563EB] font-bold">PR #12 APPROVED</span>
                                    </div>
                                    <div className="space-y-3">
                                        <div className={`p-4 rounded-xl border flex items-start gap-3 ${isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                            <div className="w-8 h-8 rounded-full bg-[#2563EB] text-white flex items-center justify-center text-xs font-bold shrink-0">YS</div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Yasseen Sabry</span>
                                                    <span className={`text-[10px] ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Lead Architect & Instructor</span>
                                                </div>
                                                <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-gray-300' : 'text-[#444444]'}`}>
                                                    "Great refactor on the database query indexing! Switching to compound indexes reduced the table scan overhead by 92%."
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>

                </div>
            </section>

            {/* ─── 7. Real Projects ("Learn by building real things.") ─── */}
            <section id="projects" className={`py-24 sm:py-32 border-t ${isDark ? 'bg-[#0E0E10] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2]'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    {/* Section Header */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                        <div className="text-left max-w-2xl">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Real Startup Builds</span>
                            <h2 className={`text-4xl sm:text-5xl font-black tracking-tight mt-2 mb-3 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                Learn by building real things.
                            </h2>
                            <p className={`text-base ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                Turn what you learn into projects you can actually show to hiring managers, clients, and technical co-founders.
                            </p>
                        </div>

                        {/* Project switcher tabs */}
                        <div className="flex flex-wrap gap-2">
                            {REAL_PROJECTS.map((proj, idx) => (
                                <button
                                    key={proj.id}
                                    onClick={() => setActiveProjectTab(idx)}
                                    className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all border ${
                                        activeProjectTab === idx
                                            ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                                            : (isDark 
                                                ? 'bg-[#18181C] text-gray-400 hover:text-white border-white/10' 
                                                : 'bg-[#F7F7F5] text-[#666666] hover:text-[#111111] border-[#E5E5E2]')
                                    }`}
                                >
                                    {proj.title}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Large Featured Project Preview Showcase */}
                    {(() => {
                        const currentProj = REAL_PROJECTS[activeProjectTab];
                        return (
                            <div className={`rounded-3xl border p-8 lg:p-12 shadow-sm text-left ${
                                isDark ? 'bg-[#141416] border-white/10 text-white' : 'bg-[#FAFAF9] border-[#E5E5E2]'
                            }`}>
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                                    
                                    {/* Left: Project Details */}
                                    <div className="lg:col-span-6 space-y-6">
                                        <div>
                                            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                                                {currentProj.category}
                                            </span>
                                            <h3 className={`text-3xl sm:text-4xl font-black mt-1 mb-2 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                                {currentProj.title}
                                            </h3>
                                            <p className={`text-sm font-semibold ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                                {currentProj.subtitle}
                                            </p>
                                        </div>

                                        <p className={`text-sm leading-relaxed font-normal ${isDark ? 'text-gray-300' : 'text-[#444444]'}`}>
                                            {currentProj.description}
                                        </p>

                                        {/* Technology Tags */}
                                        <div className="flex flex-wrap gap-1.5">
                                            {currentProj.tech.map((t) => (
                                                <span key={t} className={`px-3 py-1 rounded-md border text-xs font-medium ${
                                                    isDark ? 'bg-[#18181C] border-white/10 text-gray-200' : 'bg-[#FFFFFF] border-[#E5E5E2] text-[#111111]'
                                                }`}>
                                                    {t}
                                                </span>
                                            ))}
                                        </div>

                                        {/* Feature Highlights */}
                                        <div className="space-y-2.5 pt-2">
                                            {currentProj.highlights.map((h, i) => (
                                                <div key={i} className={`flex items-start gap-2.5 text-xs ${isDark ? 'text-gray-300' : 'text-[#333333]'}`}>
                                                    <CheckCircle2 size={16} className="text-[#2563EB] shrink-0 mt-0.5" />
                                                    <span>{h}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Performance Metrics */}
                                        <div className={`grid grid-cols-3 gap-3 pt-4 border-t ${isDark ? 'border-white/10' : 'border-[#E5E5E2]'}`}>
                                            {Object.entries(currentProj.metrics).map(([key, val]) => (
                                                <div key={key} className={`p-3 border rounded-xl ${
                                                    isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2]'
                                                }`}>
                                                    <span className={`block text-[10px] uppercase font-bold ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>{key}</span>
                                                    <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>{val}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Right: Realistic Product UI Mockup */}
                                    <div className={`lg:col-span-6 border rounded-2xl p-6 shadow-md ${
                                        isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2]'
                                    }`}>
                                        <div className={`flex items-center justify-between pb-4 mb-4 border-b ${isDark ? 'border-white/10' : 'border-[#E5E5E2]'}`}>
                                            <div className="flex items-center gap-2">
                                                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                                                <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                                                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                                                <span className={`ml-2 text-xs font-mono ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>app.{currentProj.title.toLowerCase()}.io/dashboard</span>
                                            </div>
                                            <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                                                v2.4.0 Live
                                            </span>
                                        </div>

                                        {/* Mockup Inner Body */}
                                        <div className="space-y-4">
                                            <div className="grid grid-cols-2 gap-3">
                                                <div className={`p-4 rounded-xl border ${isDark ? 'bg-[#141416] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                                    <span className={`text-[10px] uppercase font-bold ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Total Processed Volume</span>
                                                    <span className={`block text-xl font-black mt-1 ${isDark ? 'text-white' : 'text-[#111111]'}`}>$4,829,120</span>
                                                    <span className="text-[10px] text-emerald-400 font-semibold">+18.4% this month</span>
                                                </div>
                                                <div className={`p-4 rounded-xl border ${isDark ? 'bg-[#141416] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                                    <span className={`text-[10px] uppercase font-bold ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Active API Gateway</span>
                                                    <span className={`block text-xl font-black mt-1 ${isDark ? 'text-white' : 'text-[#111111]'}`}>99.99%</span>
                                                    <span className="text-[10px] text-[#3B82F6] font-semibold">12ms average latency</span>
                                                </div>
                                            </div>

                                            {/* Data Rows Preview */}
                                            <div className="space-y-2">
                                                <div className={`p-3 rounded-lg border flex items-center justify-between text-xs ${
                                                    isDark ? 'bg-[#141416] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'
                                                }`}>
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                                                        <span className={`font-semibold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Webhook Transaction Dispatched</span>
                                                    </div>
                                                    <span className={`font-mono ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>200 OK</span>
                                                </div>
                                                <div className={`p-3 rounded-lg border flex items-center justify-between text-xs ${
                                                    isDark ? 'bg-[#141416] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'
                                                }`}>
                                                    <div className="flex items-center gap-2">
                                                        <span className="w-2 h-2 rounded-full bg-blue-500" />
                                                        <span className={`font-semibold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Ledger Sync Completed</span>
                                                    </div>
                                                    <span className={`font-mono ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>0.4ms</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                </div>
                            </div>
                        );
                    })()}

                    {/* Explore Student Projects CTA */}
                    <div className="mt-12 text-center">
                        <Link 
                            href={`/register/student?subdomain=${activeSub}`}
                            className={`inline-flex items-center gap-2 text-sm font-bold transition-colors ${
                                isDark ? 'text-white hover:text-blue-400' : 'text-[#111111] hover:text-[#2563EB]'
                            }`}
                        >
                            <span>Explore Student Projects</span>
                            <ArrowRight size={15} />
                        </Link>
                    </div>

                </div>
            </section>

            {/* ─── 8. Executive Engineering Manifesto & Leadership Standard: Yasseen Sabry ─── */}
            <section id="about-yasseen" className={`py-24 sm:py-32 border-t ${isDark ? 'bg-[#080808] border-white/10' : 'bg-[#F7F7F5] border-[#E5E5E2]'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    {/* Header */}
                    <div className="max-w-3xl text-left mb-16 sm:mb-20">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Engineering Leadership & Standard</span>
                        <h2 className={`text-4xl sm:text-5xl font-black tracking-tight mt-2 mb-3 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                            The Architectural Standard.
                        </h2>
                        <p className={`text-base ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                            Real-world software engineering isn't about memorizing syntax or tutorials. It's about designing resilient, high-throughput systems from zero to production.
                        </p>
                    </div>

                    {/* Main Architectural Showcase */}
                    <div className={`rounded-3xl border p-8 lg:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.03)] text-left mb-12 ${
                        isDark ? 'bg-[#121214] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2]'
                    }`}>
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            
                            {/* Left: Cinematic Portrait with Telemetry Badges */}
                            <div className="lg:col-span-4 flex flex-col items-center lg:items-start gap-4">
                                <div className={`relative w-full max-w-[340px] rounded-2xl overflow-hidden bg-linear-to-b from-[#1E293B] to-[#0F172A] border shadow-md group ${
                                    isDark ? 'border-white/15' : 'border-[#E5E5E2]'
                                }`}>
                                    <img 
                                        src="/yassin-developer.png" 
                                        alt="Eng. Yasseen Sabry Elawamy - Lead Systems Architect" 
                                        className="w-full h-auto object-cover object-center group-hover:scale-105 transition-transform duration-700"
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-transparent pointer-events-none" />
                                    
                                    <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="text-lg font-bold">YASSEEN SABRY ELAWAMY</h4>
                                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                                        </div>
                                        <p className="text-xs text-gray-300">المهندس ياسين صبري العوامي · Lead Systems Architect</p>
                                    </div>
                                </div>

                                {/* Quick Verified Status Ribbon */}
                                <div className={`w-full max-w-[340px] p-3.5 rounded-xl border flex items-center justify-between text-xs font-mono ${
                                    isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'
                                }`}>
                                    <span className={`flex items-center gap-2 font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        Systems Architect
                                    </span>
                                    <span className="text-[#3B82F6] font-bold">50+ Enterprise Builds</span>
                                </div>
                            </div>

                            {/* Right: The 4 Core Architectural Axioms & Manifesto */}
                            <div className="lg:col-span-8 space-y-6">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Core Axiom: Learn → Build → Engineer → Innovate</span>
                                    <h3 className={`text-2xl sm:text-3xl font-black mt-1 mb-2 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                        Engineering Complete Systems, Not Just Code
                                    </h3>
                                    <p className={`text-sm leading-relaxed font-normal ${isDark ? 'text-gray-300' : 'text-[#555555]'}`}>
                                        Software engineering begins where simple tutorials end. At YASYNX, every course and capstone project is governed by strict architectural principles designed to train developers to think like principal engineers.
                                    </p>
                                </div>

                                {/* 4 Non-Negotiable Engineering Pillars */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                                    
                                    {/* Pillar 1 */}
                                    <div className={`p-4 rounded-xl border text-left ${
                                        isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'
                                    }`}>
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span className="w-6 h-6 rounded-lg bg-blue-500/10 text-[#3B82F6] flex items-center justify-center font-bold text-xs">
                                                01
                                            </span>
                                            <h5 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Zero-Latency Execution</h5>
                                        </div>
                                        <p className={`text-[11px] leading-relaxed ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                            Zero-allocation parsing, asynchronous Tokio pipelines in Rust, and high-concurrency channel architectures in Go.
                                        </p>
                                    </div>

                                    {/* Pillar 2 */}
                                    <div className={`p-4 rounded-xl border text-left ${
                                        isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'
                                    }`}>
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-bold text-xs">
                                                02
                                            </span>
                                            <h5 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Resilient Data Flows</h5>
                                        </div>
                                        <p className={`text-[11px] leading-relaxed ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                            Strict ACID transaction consistency with PostgreSQL, Redis cache-aside invalidation, and data modeling.
                                        </p>
                                    </div>

                                    {/* Pillar 3 */}
                                    <div className={`p-4 rounded-xl border text-left ${
                                        isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'
                                    }`}>
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs">
                                                03
                                            </span>
                                            <h5 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>Clean System Design</h5>
                                        </div>
                                        <p className={`text-[11px] leading-relaxed ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                            Domain-Driven Design (DDD), SOLID decoupling, clean microservices, and line-by-line pull request auditing.
                                        </p>
                                    </div>

                                    {/* Pillar 4 */}
                                    <div className={`p-4 rounded-xl border text-left ${
                                        isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'
                                    }`}>
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold text-xs">
                                                04
                                            </span>
                                            <h5 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>End-to-End Ownership</h5>
                                        </div>
                                        <p className={`text-[11px] leading-relaxed ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                            From pixel-perfect client state in Next.js & React Native down to Docker containerization and Edge routing.
                                        </p>
                                    </div>

                                </div>

                                {/* Key Highlights Metric Strip */}
                                <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t text-left ${
                                    isDark ? 'border-white/10' : 'border-[#E5E5E2]'
                                }`}>
                                    <div className={`p-3 border rounded-xl ${isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                        <span className={`block text-[10px] uppercase font-bold ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Engineers Guided</span>
                                        <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>10,000+</span>
                                    </div>
                                    <div className={`p-3 border rounded-xl ${isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                        <span className={`block text-[10px] uppercase font-bold ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Production Systems</span>
                                        <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>50+ Scaled Apps</span>
                                    </div>
                                    <div className={`p-3 border rounded-xl ${isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                        <span className={`block text-[10px] uppercase font-bold ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Standard</span>
                                        <span className={`text-sm font-bold ${isDark ? 'text-white' : 'text-[#111111]'}`}>100% Production TDD</span>
                                    </div>
                                    <div className={`p-3 border rounded-xl ${isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                        <span className={`block text-[10px] uppercase font-bold ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>Rating</span>
                                        <span className="text-sm font-bold text-emerald-400">4.98 / 5 Score</span>
                                    </div>
                                </div>

                            </div>

                        </div>
                    </div>

                    {/* Interactive Tech Capabilities Matrix */}
                    <div className={`rounded-3xl border p-8 lg:p-10 shadow-sm text-left ${
                        isDark ? 'bg-[#121214] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2]'
                    }`}>
                        <div className="mb-6">
                            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Technical Competencies</span>
                            <h3 className={`text-2xl font-bold mt-1 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                                Complete Stack Mastery & Systems Expertise
                            </h3>
                        </div>

                        {/* Category selector pills */}
                        <div className="flex flex-wrap gap-2 mb-6">
                            {TECH_STACK_MATRIX.map((stack, idx) => (
                                <button
                                    key={stack.category}
                                    onClick={() => setActiveTechCategory(idx)}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                                        activeTechCategory === idx
                                            ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                                            : (isDark 
                                                ? 'bg-[#18181C] text-gray-400 hover:text-white border-white/10' 
                                                : 'bg-[#FAFAF9] text-[#666666] hover:text-[#111111] border-[#E5E5E2]')
                                    }`}
                                >
                                    {stack.category}
                                </button>
                            ))}
                        </div>

                        {/* Selected Stack Details */}
                        {(() => {
                            const currentStack = TECH_STACK_MATRIX[activeTechCategory];
                            return (
                                <div className={`p-6 rounded-2xl border ${isDark ? 'bg-[#18181C] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                                    <h4 className={`text-base font-bold mb-1 ${isDark ? 'text-white' : 'text-[#111111]'}`}>{currentStack.category}</h4>
                                    <p className={`text-xs mb-4 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>{currentStack.desc}</p>
                                    
                                    <div className="flex flex-wrap gap-2">
                                        {currentStack.skills.map((skill) => (
                                            <span 
                                                key={skill}
                                                className={`px-3.5 py-1.5 rounded-lg border text-xs font-bold shadow-2xs ${
                                                    isDark ? 'bg-[#141416] border-white/10 text-white' : 'bg-[#FFFFFF] border-[#E5E5E2] text-[#111111]'
                                                }`}
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}

                    </div>

                </div>
            </section>

            {/* ─── 9. Interactive Systems Code Lab ("The Engineering Standard") ─── */}
            <section id="code-lab" className={`py-24 sm:py-32 border-t ${isDark ? 'bg-[#0E0E10] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2]'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    <div className="max-w-3xl text-left mb-16">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Real Engineering Artifacts</span>
                        <h2 className={`text-4xl sm:text-5xl font-black tracking-tight mt-2 mb-3 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                            Architected by Yasseen Sabry.
                        </h2>
                        <p className={`text-base ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                            Explore live snippets representing the exact architectural standards, memory constraints, and high-concurrency patterns taught inside the academy.
                        </p>
                    </div>

                    {/* Interactive Code IDE Showcase */}
                    <div className="rounded-3xl bg-[#09090B] text-white p-6 sm:p-8 shadow-2xl border border-white/10 text-left">
                        
                        {/* IDE Header & Language Switcher */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-white/10 gap-4">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                                <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                                <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                                <span className="ml-3 font-mono text-xs text-gray-400">
                                    {STACK_CODE_SNIPPETS[activeSnippet].file}
                                </span>
                            </div>

                            {/* Language Pills */}
                            <div className="flex items-center gap-2">
                                {(['nextjs', 'rust', 'go', 'ai'] as const).map((key) => (
                                    <button
                                        key={key}
                                        onClick={() => setActiveSnippet(key)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                                            activeSnippet === key
                                                ? 'bg-[#2563EB] text-white'
                                                : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                                        }`}
                                    >
                                        {STACK_CODE_SNIPPETS[key].lang}
                                    </button>
                                ))}

                                <button
                                    onClick={handleCopyCode}
                                    className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors ml-2"
                                    title="Copy Code"
                                >
                                    {copied ? <CheckCheck size={16} className="text-emerald-400" /> : <Copy size={16} />}
                                </button>
                            </div>
                        </div>

                        {/* Code Body */}
                        <div className="py-6 font-mono text-xs sm:text-sm text-gray-200 overflow-x-auto leading-relaxed">
                            <pre className="selection:bg-blue-600">
                                <code>{STACK_CODE_SNIPPETS[activeSnippet].code}</code>
                            </pre>
                        </div>

                        {/* Benchmark & Diagnostic Status Line */}
                        <div className="flex items-center justify-between pt-4 border-t border-white/10 text-xs font-mono text-gray-400">
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                                <span>{STACK_CODE_SNIPPETS[activeSnippet].output}</span>
                            </div>
                            <span className="text-gray-500 hidden sm:inline">ZERO_ALLOC_STANDARD</span>
                        </div>

                    </div>

                </div>
            </section>

            {/* ─── 10. Student Reviews & Verified Career Outcomes ─── */}
            <section id="reviews" className={`py-24 sm:py-32 border-t ${isDark ? 'bg-[#080808] border-white/10' : 'bg-[#F7F7F5] border-[#E5E5E2]'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    <div className="max-w-2xl text-left mb-16">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Verified Results</span>
                        <h2 className={`text-4xl sm:text-5xl font-black tracking-tight mt-2 mb-3 ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                            Real student career outcomes.
                        </h2>
                        <p className={`text-base ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                            Hear from engineers who transitioned from junior developers to lead architects studying under Yasseen Sabry.
                        </p>
                    </div>

                    {/* Reviews Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {STUDENT_REVIEWS.map((review, idx) => (
                            <div 
                                key={idx}
                                className={`p-8 rounded-3xl border shadow-xs text-left flex flex-col justify-between ${
                                    isDark ? 'bg-[#121214] border-white/10 text-white' : 'bg-[#FFFFFF] border-[#E5E5E2]'
                                }`}
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full">
                                            {review.badge}
                                        </span>
                                        <div className="flex text-amber-400">
                                            {[...Array(5)].map((_, i) => (
                                                <Star key={i} size={13} fill="currentColor" />
                                            ))}
                                        </div>
                                    </div>

                                    <p className={`text-xs leading-relaxed mb-6 font-medium ${isDark ? 'text-gray-300' : 'text-[#444444]'}`}>
                                        &ldquo;{review.comment}&rdquo;
                                    </p>
                                </div>

                                <div className={`pt-4 border-t ${isDark ? 'border-white/10' : 'border-[#E5E5E2]'}`}>
                                    <span className={`font-bold text-sm block ${isDark ? 'text-white' : 'text-[#111111]'}`}>{review.student}</span>
                                    <span className={`text-xs block mt-0.5 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>{review.role}</span>
                                    <span className="text-[11px] font-semibold text-[#3B82F6] block mt-2">{review.metric}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>
            </section>

            {/* ─── 11. Final CTA ("Build your future with code.") ─── */}
            <section className={`py-24 sm:py-32 border-t ${isDark ? 'bg-[#0E0E10] border-white/10' : 'bg-[#FFFFFF] border-[#E5E5E2]'}`}>
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB] mb-3 inline-block">
                        Begin Your Engineering Journey
                    </span>
                    
                    <h2 className={`text-4xl sm:text-6xl font-black tracking-tight mb-6 leading-tight ${isDark ? 'text-white' : 'text-[#111111]'}`}>
                        Build your future with code.
                    </h2>
                    
                    <p className={`text-lg sm:text-xl max-w-2xl mx-auto mb-10 font-normal leading-relaxed ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                        Join Yasseen Sabry's engineering academy today and transform your skills into real, production-grade software architectures.
                    </p>

                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <Link 
                            href={`/register/student?subdomain=${activeSub}`}
                            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#2563EB] text-white text-base font-semibold hover:bg-blue-500 transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                        >
                            <span>Start Learning Now</span>
                            <ArrowRight size={17} />
                        </Link>

                        <a 
                            href="#courses"
                            className={`inline-flex items-center gap-2 px-8 py-4 rounded-full border text-base font-semibold transition-all duration-200 shadow-xs ${
                                isDark 
                                    ? 'bg-[#18181C] border-white/15 text-white hover:bg-white/10' 
                                    : 'bg-[#F7F7F5] border-[#E5E5E2] text-[#111111] hover:bg-[#E5E5E2]'
                            }`}
                        >
                            Explore Courses
                        </a>
                    </div>

                </div>
            </section>

            {/* ─── 12. Footer (Multi-Column) ─── */}
            <footer className={`py-16 border-t ${isDark ? 'bg-[#050507] border-white/10' : 'bg-[#FAFAF9] border-[#E5E5E2]'}`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    
                    <div className={`grid grid-cols-2 md:grid-cols-5 gap-8 pb-12 border-b text-left ${isDark ? 'border-white/10' : 'border-[#E5E5E2]'}`}>
                        
                        {/* Brand Column */}
                        <div className="col-span-2 space-y-4">
                            <div className="flex items-center gap-3">
                                <YasynxLogoIcon className="w-9 h-9" />
                                <span className={`text-base font-bold tracking-tight ${isDark ? 'text-white' : 'text-[#111111]'}`}>YASYNX</span>
                            </div>
                            <p className={`text-xs leading-relaxed max-w-sm ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                Premium engineering education platform & software ecosystem founded and led by Yasseen Sabry. Teaching modern full-stack, distributed backend systems, mobile development, and AI engineering.
                            </p>
                            <div className={`text-xs pt-1 ${isDark ? 'text-gray-500' : 'text-[#666666]'}`}>
                                Subdomain: <span className="font-mono text-[#3B82F6]">yasynx.alshateracademy.com</span>
                            </div>
                        </div>

                        {/* Navigation Links Column */}
                        <div>
                            <h4 className={`text-xs font-bold uppercase tracking-wider mb-4 ${isDark ? 'text-white' : 'text-[#111111]'}`}>Curriculum</h4>
                            <ul className={`space-y-2.5 text-xs ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                <li><a href="#courses" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>منهج البكالوريا (Baccalaureate)</a></li>
                                <li><a href="#courses" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Next.js 15 Full-Stack</a></li>
                                <li><a href="#courses" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Rust Systems Engineering</a></li>
                                <li><a href="#courses" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Go Concurrency & Sockets</a></li>
                                <li><a href="#courses" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>React Native & Expo Mobile</a></li>
                                <li><a href="#courses" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Web AppSec & Pentesting</a></li>
                                <li><a href="#courses" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>AI Agents & Vector DBs</a></li>
                            </ul>
                        </div>

                        {/* Platform Column */}
                        <div className="space-y-3 text-xs">
                            <h4 className={`font-bold uppercase tracking-wider text-[11px] ${isDark ? 'text-white' : 'text-[#111111]'}`}>Platform</h4>
                            <ul className={`space-y-2 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                <li><a href="#courses" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Courses</a></li>
                                <li><a href="#learning-paths" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Learning Paths</a></li>
                                <li><a href="#projects" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Projects</a></li>
                                <li><a href="#about-yasseen" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>About Yasseen</a></li>
                            </ul>
                        </div>

                        {/* Resources Column */}
                        <div className="space-y-3 text-xs">
                            <h4 className={`font-bold uppercase tracking-wider text-[11px] ${isDark ? 'text-white' : 'text-[#111111]'}`}>Resources</h4>
                            <ul className={`space-y-2 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                <li><a href="#experience" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Methodology</a></li>
                                <li><a href="#code-lab" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Systems Code Lab</a></li>
                                <li><a href="#reviews" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Student Outcomes</a></li>
                                <li><Link href={`/register/student?subdomain=${activeSub}`} className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Join Academy</Link></li>
                            </ul>
                        </div>

                        {/* Company Column */}
                        <div className="space-y-3 text-xs">
                            <h4 className={`font-bold uppercase tracking-wider text-[11px] ${isDark ? 'text-white' : 'text-[#111111]'}`}>Access & Legal</h4>
                            <ul className={`space-y-2 ${isDark ? 'text-gray-400' : 'text-[#666666]'}`}>
                                <li><Link href="/login" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Student Login</Link></li>
                                <li><Link href="/privacy" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Privacy Policy</Link></li>
                                <li><Link href="/terms" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Terms of Service</Link></li>
                                <li><a href="mailto:contact@yasynx.com" className={`transition-colors ${isDark ? 'hover:text-white' : 'hover:text-[#111111]'}`}>Support & Inquiries</a></li>
                            </ul>
                        </div>

                    </div>

                    {/* Bottom Copyright */}
                    <div className={`pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs ${
                        isDark ? 'text-gray-500' : 'text-[#666666]'
                    }`}>
                        <p>&copy; {new Date().getFullYear()} YASYNX & Eng. Yasseen Sabry Elawamy. All rights reserved.</p>
                        <DeveloperCredits variant="simple" />
                    </div>

                </div>
            </footer>

        </div>
    );
}
