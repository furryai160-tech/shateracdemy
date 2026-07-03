import { useState, useEffect, useRef } from 'react';
import { Loader2, PlayCircle, AlertCircle, Maximize, Minimize } from 'lucide-react';
import { fetchAPI } from '../../lib/api';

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

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            setUser(JSON.parse(userStr));
        }
    }, []);

    // Hooks must be called before conditional returns
    const containerRef = useRef<HTMLDivElement>(null);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(
                !!document.fullscreenElement ||
                !!(document as any).webkitFullscreenElement ||
                !!(document as any).mozFullScreenElement
            );
        };
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
        document.addEventListener('mozfullscreenchange', handleFullscreenChange);
        return () => {
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
            document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
            document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
        };
    }, []);
    useEffect(() => {
        if (!videoId) {
            setLoading(false);
            return;
        }

        const loadUserAndPlayback = async () => {
            try {
                setLoading(true);
                setError(null);

                // Fetch secure playback info
                const playbackData = await fetchAPI(`/video/info?videoId=${encodeURIComponent(videoId)}&provider=${provider}`);

                setPlaybackInfo(playbackData);
            } catch (err) {
                console.error("Failed to load video data", err);
                setError("Failed to load video player. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        loadUserAndPlayback();
    }, [videoId, provider]);

    // Randomize watermark position every 5 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            const top = Math.floor(Math.random() * 80) + 10 + '%';
            const left = Math.floor(Math.random() * 80) + 10 + '%';
            setWatermarkPosition({ top, left });
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    if (!videoId) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-white/50 gap-4 bg-black">
                <PlayCircle size={64} className="opacity-50" />
                <p className="text-lg font-medium">No video content available</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full bg-black text-white">
                <Loader2 size={40} className="animate-spin text-blue-500" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-full bg-black text-white gap-3">
                <AlertCircle size={40} className="text-red-500" />
                <p>{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="px-4 py-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-sm"
                >
                    Retry
                </button>
            </div>
        );
    }

    const toggleFullscreen = () => {
        const el = containerRef.current as any;
        if (!el) return;

        const doc = document as any;
        const isFs = !!document.fullscreenElement || !!doc.webkitFullscreenElement || !!doc.mozFullScreenElement;

        if (!isFs) {
            // Enter fullscreen — try all vendor prefixes
            if (el.requestFullscreen) el.requestFullscreen();
            else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen(); // iOS Safari
            else if (el.webkitEnterFullscreen) el.webkitEnterFullscreen();     // iOS video element
            else if (el.mozRequestFullScreen) el.mozRequestFullScreen();
        } else {
            // Exit fullscreen
            if (doc.exitFullscreen) doc.exitFullscreen();
            else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
            else if (doc.mozCancelFullScreen) doc.mozCancelFullScreen();
        }
    };
    const WatermarkOverlay = () => (
        user ? (
            <div
                className="absolute text-white/80 text-sm md:text-base font-bold pointer-events-none select-none z-[100] font-mono tracking-widest drop-shadow-[0_0px_4px_rgba(0,0,0,1)] transition-all ease-linear"
                style={{ 
                    top: watermarkPosition.top, 
                    left: watermarkPosition.left,
                    transitionDuration: '5000ms',
                    textShadow: '0 2px 4px rgba(0,0,0,0.9), 0 -1px 2px rgba(0,0,0,0.9)'
                }}
            >
                {user.phone || user.id} <br /> {user.name}
            </div>
        ) : null
    );

    const FullscreenButton = () => (
        <button
            onClick={toggleFullscreen}
            className="absolute bottom-4 right-4 z-[60] bg-black/50 hover:bg-black/80 text-white p-2.5 rounded-xl border border-white/10 backdrop-blur-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
            title={isFullscreen ? 'تصغير الشاشة' : 'تكبير الشاشة'}
        >
            {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
        </button>
    );

    const activeProvider = playbackInfo?.provider || provider;
    const activeVideoId = playbackInfo?.videoId || videoId;

    return (
        <div ref={containerRef} className="w-full h-full bg-black relative group overflow-hidden" onContextMenu={(e) => e.preventDefault()}>
            <WatermarkOverlay />
            {/* Fullscreen button: always visible on mobile (touch), show on hover on desktop */}
            <div className="opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-300">
                <FullscreenButton />
            </div>

            {activeProvider === 'VDOCIPHER' && (
                <div className="w-full h-full flex items-center justify-center text-white">
                    <div className="text-center">
                        <p className="font-mono text-xs text-green-400 mb-2">SECURE PLAYBACK ACTIVE</p>
                        <p>Vdocipher Player Stub</p>
                        <p className="text-xs text-slate-500 mt-1">OTP: {playbackInfo?.otp}</p>
                    </div>
                </div>
            )}

            {activeProvider === 'BUNNY' && (
                <iframe
                    src={playbackInfo?.url}
                    className="absolute inset-0 w-full h-full"
                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                // Note: allowFullScreen is removed so user clicks our custom button to fullscreen the container!
                />
            )}

            {activeProvider === 'YOUTUBE' && (
                <div className="relative w-full h-full bg-black select-none overflow-hidden">
                    {/* YouTube Player cropped to hide top title, "More videos", Share, and Watch Later buttons */}
                    <iframe
                        src={playbackInfo?.url || `https://www.youtube.com/embed/${activeVideoId}?rel=0&fs=0&modestbranding=1`}
                        className="absolute w-full h-[118%] -top-[18%] left-0"
                        title={title}
                        sandbox="allow-scripts allow-same-origin allow-presentation"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    />
                    
                    {/* Top Overlay to block any mouse interaction in the cropped area just in case */}
                    <div 
                        className="absolute top-0 left-0 right-0 h-16 bg-transparent z-10 pointer-events-auto" 
                        onContextMenu={(e) => e.preventDefault()} 
                    />
                </div>
            )}

            {activeProvider === 'LOCAL' && (
                <video
                    controls
                    controlsList="nodownload nofullscreen" // Disables standard HTML5 fullscreen
                    onContextMenu={(e) => e.preventDefault()}
                    className="w-full h-full object-contain"
                    src={playbackInfo?.url}
                >
                    Your browser does not support the video tag.
                </video>
            )}

            {!['VDOCIPHER', 'BUNNY', 'YOUTUBE', 'LOCAL'].includes(activeProvider) && (
                <div className="bg-black text-white p-4 h-full flex justify-center items-center">Unknown Provider</div>
            )}
        </div>
    );
}
