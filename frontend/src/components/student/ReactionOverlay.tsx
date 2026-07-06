'use client';

import { useEffect, useState, useCallback, memo, forwardRef, useImperativeHandle } from 'react';
import { useRoomContext } from '@livekit/components-react';
import { RoomEvent } from 'livekit-client';

export interface FloatingReaction {
    id: string;
    emoji: string;
    x: number;
    senderName: string;
}

interface ReactionOverlayProps {
    onReactReceived?: () => void;
}

export interface ReactionOverlayRef {
    addReaction: (emoji: string, senderName: string) => void;
}

// ─── Floating Reaction Bubble ───────────────────────────────────
function ReactionBubble({ reaction, onDone }: { reaction: FloatingReaction; onDone: () => void }) {
    useEffect(() => {
        const t = setTimeout(onDone, 3000);
        return () => clearTimeout(t);
    }, [onDone]);

    return (
        <div
            className="absolute pointer-events-none select-none z-30 flex flex-col items-center gap-0.5"
            style={{
                left: `${reaction.x}%`,
                bottom: '100px',
                animation: 'floatUp 3s ease-out forwards',
            }}
        >
            <span style={{ fontSize: '2.2rem', lineHeight: 1 }}>{reaction.emoji}</span>
            <span className="text-white/80 text-[10px] font-bold bg-black/60 px-2 py-0.5 rounded-full shadow-md whitespace-nowrap">
                {reaction.senderName}
            </span>
        </div>
    );
}

export const ReactionOverlay = memo(forwardRef<ReactionOverlayRef, ReactionOverlayProps>(function ReactionOverlay({ onReactReceived }, ref) {
    const room = useRoomContext();
    const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([]);

    const addFloatingReaction = useCallback((emoji: string, senderName: string) => {
        const id = `${Date.now()}_${Math.random()}`;
        const x = 10 + Math.random() * 80; // 10% to 90%
        setFloatingReactions(prev => [...prev.slice(-25), { id, emoji, x, senderName }]);
    }, []);

    useImperativeHandle(ref, () => ({
        addReaction: addFloatingReaction
    }), [addFloatingReaction]);

    const removeReaction = useCallback((id: string) => {
        setFloatingReactions(prev => prev.filter(r => r.id !== id));
    }, []);

    useEffect(() => {
        const handleData = (payload: Uint8Array) => {
            try {
                const msg = JSON.parse(new TextDecoder().decode(payload));
                if (msg.type === 'reaction' && msg.emoji) {
                    addFloatingReaction(msg.emoji, msg.participantName);
                    if (onReactReceived) onReactReceived();
                }
            } catch { /* non-critical */ }
        };
        room.on(RoomEvent.DataReceived, handleData);
        return () => { room.off(RoomEvent.DataReceived, handleData); };
    }, [room, addFloatingReaction, onReactReceived]);

    return (
        <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden">
            {floatingReactions.map(r => (
                <ReactionBubble key={r.id} reaction={r} onDone={() => removeReaction(r.id)} />
            ))}
        </div>
    );
}));
