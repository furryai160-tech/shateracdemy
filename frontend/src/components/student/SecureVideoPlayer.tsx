'use client';

import { useState, useEffect, useRef } from 'react';
import { Loader2, PlayCircle, AlertCircle, Maximize, Minimize, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { fetchAPI } from '../../lib/api';

// ===== Custom YouTube Player using postMessage API =====
// Controls the YouTube iframe directly via postMessage without react-player
const CustomYoutubePlayer = ({ embedUrl, title, isFullscreen, toggleFullscreen }: {
    embedUrl: string;
    title: string;
    isFullscreen: boolean;
    toggleFullscreen: () => void;
}) => {
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [playing, setPlaying] = useState(false);
    const [muted, setMuted] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const controlsTimeout = useRef<NodeJS.Timeout | null>(null);

    // Build the embed URL with required API params
    const secureEmbedUrl = (() => {
        try {
            const url = new URL(embedUrl);
            url.searchParams.set('enablejsapi', '1');
            url.searchParams.set('rel', '0');
            url.searchParams.set('fs', '0');
            url.searchParams.set('modestbranding', '1');
            url.searchParams.set('controls', '0');
            url.searchParams.set('disablekb', '1');
            url.searchParams.set('iv_load_policy', '3');
            url.searchParams.set('showinfo', '0');
            url.searchParams.set('origin', window.location.origin);
            return url.toString();
        } catch {
            return embedUrl;
        }
    })();

    const postToPlayer = (action: object) => {
        iframeRef.current?.contentWindow?.postMessage(JSON.stringify(action), '*');
    };

    const handlePlayPause = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (playing) {
            postToPlayer({ event: 'command', func: 'pauseVideo', args: [] });
            setPlaying(false);
        } else {
            postToPlayer({ event: 'command', func: 'playVideo', args: [] });
            setPlaying(true);
        }
    };

    const [volume, setVolume] = useState(100);
    const [speed, setSpeed] = useState(1);
    const [showSpeedMenu, setShowSpeedMenu] = useState(false);
    const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        const handleMessage = (e: MessageEvent) => {
            try {
                const data = JSON.parse(e.data);
                if (data.event === 'infoDelivery' && data.info) {
                    if (data.info.currentTime !== undefined) setCurrentTime(data.info.currentTime);
                    if (data.info.duration !== undefined) setDuration(data.info.duration);
                } else if (data.event === 'initialDelivery' && data.info) {
                    if (data.info.duration !== undefined) setDuration(data.info.duration);
                }
            } catch (err) {}
        };
        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    const formatTime = (seconds: number) => {
        if (!seconds || isNaN(seconds)) return '0:00';
        const m = Math.floor(seconds / 60);
        const s = Math.floor(seconds % 60);
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = parseFloat(e.target.value);
        setCurrentTime(time);
        postToPlayer({ event: 'command', func: 'seekTo', args: [time, true] });
    };

    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseInt(e.target.value);
        setVolume(val);
        setMuted(val === 0);
        postToPlayer({ event: 'command', func: 'setVolume', args: [val] });
        if (val > 0) postToPlayer({ event: 'command', func: 'unMute', args: [] });
    };

    const handleToggleMuted = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (muted) {
            postToPlayer({ event: 'command', func: 'unMute', args: [] });
            postToPlayer({ event: 'command', func: 'setVolume', args: [volume || 80] });
        } else {
            postToPlayer({ event: 'command', func: 'mute', args: [] });
        }
        setMuted(!muted);
    };

    const handleSpeedChange = (s: number, e: React.MouseEvent) => {
        e.stopPropagation();
        setSpeed(s);
        setShowSpeedMenu(false);
        postToPlayer({ event: 'command', func: 'setPlaybackRate', args: [s] });
    };

    const qualities = [
        { label: 'تلقائي', value: 'default' },
        { label: '1080p', value: 'hd1080' },
        { label: '720p', value: 'hd720' },
        { label: '480p', value: 'large' },
        { label: '360p', value: 'medium' },
        { label: '240p', value: 'small' },
    ];
    const [quality, setQuality] = useState('default');
    const [showQualityMenu, setShowQualityMenu] = useState(false);

    const handleQualityChange = (q: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setQuality(q);
        setShowQualityMenu(false);
        postToPlayer({ event: 'command', func: 'setPlaybackQuality', args: [q] });
    };

    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
        controlsTimeout.current = setTimeout(() => {
            if (playing) setShowControls(false);
        }, 3000);
    };

    useEffect(() => {
        if (!playing) setShowControls(true);
    }, [playing]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
                e.preventDefault();
                if (playing) {
                    postToPlayer({ event: 'command', func: 'pauseVideo', args: [] });
                    setPlaying(false);
                } else {
                    postToPlayer({ event: 'command', func: 'playVideo', args: [] });
                    setPlaying(true);
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [playing]);

    return (
        <div
            className="relative w-full h-full bg-black select-none overflow-hidden"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => playing && setShowControls(false)}
        >
            <iframe
                ref={iframeRef}
                src={secureEmbedUrl}
                className="absolute inset-0 w-full h-full border-0"
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
                sandbox="allow-scripts allow-same-origin allow-presentation"
                onLoad={() => postToPlayer({ event: 'listening' })}
            />

            <div
                className="absolute inset-0 z-10 cursor-pointer"
                onClick={handlePlayPause}
                onContextMenu={(e) => e.preventDefault()}
            >
                {!playing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <div className="bg-blue-600/90 hover:bg-blue-500 text-white rounded-full p-5 shadow-2xl transition-all transform hover:scale-110">
                            <Play size={44} className="fill-current ml-1" />
                        </div>
                    </div>
                )}
            </div>

            <div className={`absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pb-4 pt-8 transition-opacity duration-300 flex flex-col gap-3 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <div className="flex items-center gap-3 w-full" onClick={(e) => e.stopPropagation()}>
                    <span className="text-white text-xs font-mono">{formatTime(currentTime)}</span>
                    <input
                        type="range"
                        min={0}
                        max={duration || 100}
                        value={currentTime}
                        onChange={handleSeek}
                        className="w-full h-1.5 accent-blue-500 cursor-pointer"
                    />
                    <span className="text-white text-xs font-mono">{formatTime(duration)}</span>
                </div>

                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4 text-white">
                        <button onClick={handlePlayPause} className="hover:text-blue-400 transition-colors focus:outline-none">
                            {playing ? <Pause size={24} className="fill-current" /> : <Play size={24} className="fill-current" />}
                        </button>

                        <div className="flex items-center gap-2 group/vol" onClick={(e) => e.stopPropagation()}>
                            <button onClick={handleToggleMuted} className="hover:text-blue-400 transition-colors focus:outline-none">
                                {muted || volume === 0 ? <VolumeX size={22} /> : <Volume2 size={22} />}
                            </button>
                            <input
                                type="range"
                                min={0}
                                max={100}
                                value={muted ? 0 : volume}
                                onChange={handleVolumeChange}
                                className="w-0 group-hover/vol:w-20 transition-all duration-300 h-1.5 accent-blue-500 cursor-pointer"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 text-white">
                        <div className="relative" onClick={(e) => e.stopPropagation()}>
                            <button
                                onClick={(e) => { e.stopPropagation(); setShowQualityMenu(!showQualityMenu); setShowSpeedMenu(false); }}
                                className="text-sm font-bold hover:text-blue-400 transition-colors focus:outline-none bg-white/10 px-2 py-0.5 rounded"
                            >
                                {qualities.find(q => q.value === quality)?.label || 'تلقائي'}
                            </button>
                            {showQualityMenu && (
                                <div className="absolute bottom-8 right-0 bg-black/90 border border-white/20 rounded-xl overflow-hidden flex flex-col min-w-[90px] shadow-2xl">
                                    {qualities.map(q => (
                                        <button
                                            key={q.value}
                                            onClick={(e) => handleQualityChange(q.value, e)}
                                            className={`px-4 py-2 text-sm text-right hover:bg-blue-600 transition-colors ${quality === q.value ? 'text-blue-400 font-bold' : ''}`}
                                        >
                                            {q.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="relative" onClick={(e) => e.stopPropagation()}>
                            <button
                                onClick={(e) => { e.stopPropagation(); setShowSpeedMenu(!showSpeedMenu); setShowQualityMenu(false); }}
                                className="text-sm font-bold hover:text-blue-400 transition-colors focus:outline-none bg-white/10 px-2 py-0.5 rounded"
                            >
                                {speed}x
                            </button>
                            {showSpeedMenu && (
                                <div className="absolute bottom-8 right-0 bg-black/90 border border-white/20 rounded-xl overflow-hidden flex flex-col min-w-[80px] shadow-2xl">
                                    {speeds.map(s => (
                                        <button
                                            key={s}
                                            onClick={(e) => handleSpeedChange(s, e)}
                                            className={`px-4 py-2 text-sm text-left hover:bg-blue-600 transition-colors ${speed === s ? 'text-blue-400 font-bold' : ''}`}
                                        >
                                            {s}x
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <button
                            onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }}
                            className="hover:text-blue-400 transition-colors focus:outline-none"
                        >
                            {isFullscreen ? <Minimize size={22} /> : <Maximize size={22} />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

interface SecureVideoPlayerProps {
    videoId: string;
    provider: 'VDOCIPHER' | 'BUNNY' | 'YOUTUBE' | 'LOCAL';
    title: string;
}

export function SecureVideoPlayer({ videoId, provider, title }: SecureVideoPlayerProps) {
    const [playbackInfo, setPlaybackInfo] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [user, setUser] = useState<any>(null);
    const [watermarkPosition, setWatermarkPosition] = useState({ top: '10%', left: '10%' });
    const containerRef = useRef<HTMLDivElement>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) setUser(JSON.parse(userStr));
    }, []);

    useEffect(() => {
        const handleFSChange = () => {
            setIsFullscreen(
                !!document.fullscreenElement ||
                !!(document as any).webkitFullscreenElement ||
                !!(document as any).mozFullScreenElement
            );
        };
        document.addEventListener('fullscreenchange', handleFSChange);
        document.addEventListener('webkitfullscreenchange', handleFSChange);
        document.addEventListener('mozfullscreenchange', handleFSChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleFSChange);
            document.removeEventListener('webkitfullscreenchange', handleFSChange);
            document.removeEventListener('mozfullscreenchange', handleFSChange);
        };
    }, []);

    useEffect(() => {
        if (!videoId) { setLoading(false); return; }
        const load = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await fetchAPI(`/video/info?videoId=${encodeURIComponent(videoId)}&provider=${provider}`);
                setPlaybackInfo(data);
            } catch (err) {
                console.error('Failed to load video', err);
                setError('فشل تحميل المشغل. يرجى المحاولة مجدداً.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [videoId, provider]);

    useEffect(() => {
        const interval = setInterval(() => {
            setWatermarkPosition({
                top: Math.floor(Math.random() * 80) + 10 + '%',
                left: Math.floor(Math.random() * 80) + 10 + '%',
            });
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const toggleFullscreen = () => {
        const el = containerRef.current as any;
        if (!el) return;
        const doc = document as any;
        const isFs = !!document.fullscreenElement || !!doc.webkitFullscreenElement || !!doc.mozFullScreenElement;
        if (!isFs) {
            if (el.requestFullscreen) el.requestFullscreen();
            else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
            else if (el.mozRequestFullScreen) el.mozRequestFullScreen();
        } else {
            if (doc.exitFullscreen) doc.exitFullscreen();
            else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
            else if (doc.mozCancelFullScreen) doc.mozCancelFullScreen();
        }
    };

    if (!videoId) return (
        <div className="flex flex-col items-center justify-center h-full text-white/50 gap-4 bg-black">
            <PlayCircle size={64} className="opacity-50" />
            <p className="text-lg font-medium">لا يوجد محتوى فيديو</p>
        </div>
    );

    if (loading) return (
        <div className="flex items-center justify-center h-full bg-black text-white">
            <Loader2 size={40} className="animate-spin text-blue-500" />
        </div>
    );

    if (error) return (
        <div className="flex flex-col items-center justify-center h-full bg-black text-white gap-3">
            <AlertCircle size={40} className="text-red-500" />
            <p>{error}</p>
            <button onClick={() => window.location.reload()} className="px-4 py-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-sm">
                إعادة المحاولة
            </button>
        </div>
    );

    const activeProvider = playbackInfo?.provider || provider;
    const activeVideoId = playbackInfo?.videoId || videoId;

    // Build YouTube embed URL from whatever was stored (full URL, embed URL, or ID)
    const getYoutubeEmbedUrl = () => {
        const stored = playbackInfo?.url || activeVideoId;
        if (!stored) return '';

        // Already an embed URL
        if (stored.includes('/embed/')) return stored;

        // Extract video ID from any YouTube URL format
        const match = stored.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|live\/|v\/|embed\/))([\\w-]{11})/);
        if (match && match[1]) return `https://www.youtube.com/embed/${match[1]}`;

        // If it looks like a bare ID (11 chars)
        if (/^[\w-]{11}$/.test(stored)) return `https://www.youtube.com/embed/${stored}`;

        return stored;
    };

    return (
        <div ref={containerRef} className="w-full h-full bg-black relative group overflow-hidden" onContextMenu={(e) => e.preventDefault()}>
            {/* Watermark */}
            {user && (
                <div
                    className="absolute text-white/80 text-sm md:text-base font-bold pointer-events-none select-none z-50 font-mono tracking-widest drop-shadow-[0_0px_4px_rgba(0,0,0,1)] transition-all ease-linear"
                    style={{
                        top: watermarkPosition.top,
                        left: watermarkPosition.left,
                        transitionDuration: '5000ms',
                        textShadow: '0 2px 4px rgba(0,0,0,0.9), 0 -1px 2px rgba(0,0,0,0.9)'
                    }}
                >
                    {user.phone || user.id} <br /> {user.name}
                </div>
            )}

            {/* Fullscreen button (non-youtube) */}
            {activeProvider !== 'YOUTUBE' && (
                <button
                    onClick={toggleFullscreen}
                    className="absolute bottom-4 right-4 z-30 bg-black/50 hover:bg-black/80 text-white p-2.5 rounded-xl border border-white/10 backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 focus:outline-none"
                >
                    {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                </button>
            )}

            {activeProvider === 'VDOCIPHER' && (
                <div className="w-full h-full flex items-center justify-center text-white">
                    <div className="text-center">
                        <p className="font-mono text-xs text-green-400 mb-2">SECURE PLAYBACK ACTIVE</p>
                        <p>Vdocipher Player</p>
                        <p className="text-xs text-slate-500 mt-1">OTP: {playbackInfo?.otp}</p>
                    </div>
                </div>
            )}

            {activeProvider === 'BUNNY' && (
                <iframe
                    src={playbackInfo?.url}
                    className="absolute inset-0 w-full h-full border-0"
                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                />
            )}

            {activeProvider === 'YOUTUBE' && (
                <CustomYoutubePlayer
                    embedUrl={getYoutubeEmbedUrl()}
                    title={title}
                    isFullscreen={isFullscreen}
                    toggleFullscreen={toggleFullscreen}
                />
            )}

            {activeProvider === 'LOCAL' && (
                <video
                    controls
                    controlsList="nodownload nofullscreen"
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-full object-contain"
                    src={playbackInfo?.url}
                >
                    Your browser does not support the video tag.
                </video>
            )}

            {!['VDOCIPHER', 'BUNNY', 'YOUTUBE', 'LOCAL'].includes(activeProvider) && (
                <div className="bg-black text-white p-4 h-full flex justify-center items-center">نوع الفيديو غير معروف</div>
            )}
        </div>
    );
}
