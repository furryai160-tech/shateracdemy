import { useState, useEffect, useRef } from 'react';
import { Loader2, PlayCircle, AlertCircle, Maximize, Minimize, Play, Pause, Volume2, VolumeX } from 'lucide-react';
import { fetchAPI } from '../../lib/api';
import ReactPlayer from 'react-player';

const CustomYoutubePlayer = ({ url, title, isFullscreen, toggleFullscreen }: { url: string, title: string, isFullscreen: boolean, toggleFullscreen: () => void }) => {
    const [playing, setPlaying] = useState(false);
    const [volume, setVolume] = useState(0.8);
    const [muted, setMuted] = useState(false);
    const [played, setPlayed] = useState(0);
    const [duration, setDuration] = useState(0);
    const playerRef = useRef<any>(null);
    const [showControls, setShowControls] = useState(true);
    const controlsTimeout = useRef<NodeJS.Timeout | null>(null);
    const [mounted, setMounted] = useState(false);
    const [playerError, setPlayerError] = useState<string | null>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handlePlayPause = (e: React.MouseEvent) => {
        e.stopPropagation();
        setPlaying(!playing);
    };
    
    const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value);
        setVolume(val);
        setMuted(val === 0);
    };
    
    const handleToggleMuted = (e: React.MouseEvent) => {
        e.stopPropagation();
        setMuted(!muted);
    };
    
    const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPlayed(parseFloat(e.target.value));
    };
    
    const handleSeekMouseUp = (e: any) => {
        if (playerRef.current) {
            playerRef.current.seekTo(parseFloat(e.target.value));
        }
    };

    const handleProgress = (state: any) => {
        setPlayed(state.played);
    };

    const formatTime = (seconds: number) => {
        if (isNaN(seconds)) return '00:00';
        const date = new Date(seconds * 1000);
        const hh = date.getUTCHours();
        const mm = date.getUTCMinutes();
        const ss = date.getUTCSeconds().toString().padStart(2, '0');
        if (hh) {
            return `${hh}:${mm.toString().padStart(2, '0')}:${ss}`;
        }
        return `${mm.toString().padStart(2, '0')}:${ss}`;
    };

    const handleMouseMove = () => {
        setShowControls(true);
        if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
        controlsTimeout.current = setTimeout(() => {
            if (playing) setShowControls(false);
        }, 3000);
    };

    useEffect(() => {
        if (!playing) {
            setShowControls(true);
        }
    }, [playing]);

    if (!mounted) {
        return <div className="w-full h-full bg-black" />;
    }

    return (
        <div 
            className="relative w-full h-full bg-black flex items-center justify-center group select-none"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => playing && setShowControls(false)}
        >
            {/* The actual video player - completely non-interactive */}
            <div className="absolute inset-0 pointer-events-none z-0">
                {(() => {
                    const Player: any = ReactPlayer;
                    return (
                        <Player
                            ref={playerRef}
                            url={url}
                            width="100%"
                            height="100%"
                            playing={playing}
                            volume={volume}
                            muted={muted}
                            onProgress={handleProgress}
                            onDuration={(d: number) => setDuration(d)}
                            onError={(e: any) => setPlayerError(e?.message || String(e) || 'خطأ في تشغيل الفيديو')}
                            controls={false}
                            config={{
                                youtube: {
                                    playerVars: {
                                        disablekb: 1,
                                        modestbranding: 1,
                                        rel: 0,
                                        fs: 0,
                                        showinfo: 0,
                                        iv_load_policy: 3
                                    }
                                } as any
                            }}
                        />
                    );
                })()}
            </div>
            
            {/* Debug information overlay */}
            <div className="absolute top-4 left-4 z-30 bg-black/80 text-white text-[10px] p-2 rounded-lg font-mono pointer-events-none flex flex-col gap-1 max-w-[80%]">
                <div>URL: {url}</div>
                {playerError && <div className="text-red-400">Error: {playerError}</div>}
            </div>
            
            {/* Big click overlay over the video to toggle Play/Pause */}
            <div 
                className="absolute inset-0 z-10 cursor-pointer"
                onClick={handlePlayPause}
            >
                {/* Center Play Button Overlay */}
                {!playing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <div className="bg-blue-600/90 hover:bg-blue-500 text-white rounded-full p-5 shadow-2xl transition-all transform hover:scale-110">
                            <Play size={44} className="fill-current ml-1" />
                        </div>
                    </div>
                )}
            </div>

            {/* Custom Control Bar */}
            <div 
                className={`absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/90 via-black/50 to-transparent px-4 pb-4 pt-8 transition-opacity duration-300 flex flex-col gap-3 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            >
                {/* Progress bar */}
                <div className="flex items-center w-full group/progress">
                    <input
                        type="range"
                        min={0}
                        max={0.999999}
                        step="any"
                        value={played}
                        onChange={handleSeekChange}
                        onMouseUp={handleSeekMouseUp}
                        onTouchEnd={handleSeekMouseUp}
                        className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-blue-500 group-hover/progress:h-1.5 transition-all"
                    />
                </div>

                <div className="flex items-center justify-between text-white">
                    <div className="flex items-center gap-5">
                        {/* Play/Pause Button */}
                        <button 
                            onClick={handlePlayPause} 
                            className="hover:text-blue-400 focus:outline-none transition-colors"
                        >
                            {playing ? <Pause size={24} className="fill-current" /> : <Play size={24} className="fill-current" />}
                        </button>
                        
                        {/* Volume controls */}
                        <div className="flex items-center gap-2 group/volume relative">
                            <button 
                                onClick={handleToggleMuted} 
                                className="hover:text-blue-400 focus:outline-none transition-colors"
                            >
                                {muted || volume === 0 ? <VolumeX size={22} /> : <Volume2 size={22} />}
                            </button>
                            <input
                                type="range"
                                min={0}
                                max={1}
                                step="any"
                                value={muted ? 0 : volume}
                                onChange={handleVolumeChange}
                                className="w-0 overflow-hidden group-hover/volume:w-20 group-hover/volume:ml-2 h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-blue-500 transition-all duration-300"
                            />
                        </div>
                        
                        {/* Time duration */}
                        <div className="text-sm font-mono select-none text-white/90">
                            {formatTime(played * duration)} / {formatTime(duration)}
                        </div>
                    </div>

                    <div>
                        {/* Fullscreen Button */}
                        <button 
                            onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }} 
                            className="hover:text-blue-400 focus:outline-none transition-colors"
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

            {activeProvider === 'YOUTUBE' && (() => {
                let ytUrl = playbackInfo?.url || activeVideoId;
                
                // If it's just an ID and not a full URL, make it a watch URL
                if (ytUrl && !ytUrl.includes('http') && !ytUrl.includes('youtube.com') && !ytUrl.includes('youtu.be')) {
                    ytUrl = `https://www.youtube.com/watch?v=${ytUrl}`;
                } 
                // If it's an embed URL, convert it to watch URL for ReactPlayer
                else if (ytUrl && ytUrl.includes('/embed/')) {
                    const id = ytUrl.split('/embed/')[1].split('?')[0];
                    ytUrl = `https://www.youtube.com/watch?v=${id}`;
                }

                return (
                    <CustomYoutubePlayer
                        url={ytUrl}
                        title={title}
                        isFullscreen={isFullscreen}
                        toggleFullscreen={toggleFullscreen}
                    />
                );
            })()}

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
