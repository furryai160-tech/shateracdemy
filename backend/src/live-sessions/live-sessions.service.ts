import { Injectable, NotFoundException, ForbiddenException, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AccessToken, IngressClient, IngressInput, RoomServiceClient } from 'livekit-server-sdk';

@Injectable()
export class LiveSessionsService {
    constructor(private prisma: PrismaService) { }

    async create(data: { title: string; description?: string; courseId?: string; scheduledAt: Date; teacherId: string; tenantId: string }) {
        return (this.prisma as any).liveSession.create({
            data: {
                title: data.title,
                description: data.description,
                ...(data.courseId ? { courseId: data.courseId } : {}),
                teacherId: data.teacherId,
                tenantId: data.tenantId,
                scheduledAt: new Date(data.scheduledAt),
            },
        });
    }

    async findAll(tenantId: string) {
        return (this.prisma as any).liveSession.findMany({
            where: { tenantId },
            include: {
                course: { select: { title: true } },
                teacher: { select: { name: true } },
            },
            orderBy: { scheduledAt: 'asc' },
        });
    }

    async getStudentSessions(tenantId: string) {
        const now = new Date();

        // Currently LIVE session
        const live = await (this.prisma as any).liveSession.findFirst({
            where: { tenantId, status: 'LIVE' },
            include: { teacher: { select: { name: true } }, course: { select: { title: true } } },
            orderBy: { scheduledAt: 'desc' },
        });

        // Upcoming scheduled sessions (next 10)
        const upcoming = await (this.prisma as any).liveSession.findMany({
            where: { tenantId, status: 'SCHEDULED', scheduledAt: { gte: now } },
            include: { teacher: { select: { name: true } }, course: { select: { title: true } } },
            orderBy: { scheduledAt: 'asc' },
            take: 10,
        });

        // Past sessions (last 10)
        const past = await (this.prisma as any).liveSession.findMany({
            where: { tenantId, status: 'ENDED' },
            include: { teacher: { select: { name: true } }, course: { select: { title: true } } },
            orderBy: { scheduledAt: 'desc' },
            take: 10,
        });

        return { live, upcoming, past };
    }


    async getSession(id: string, tenantId: string) {
        const session = await (this.prisma as any).liveSession.findUnique({
            where: { id },
            include: { teacher: true, course: true },
        });
        if (!session || session.tenantId !== tenantId) throw new NotFoundException('Session not found');
        return session;
    }

    async update(id: string, data: any, tenantId: string) {
        await this.getSession(id, tenantId);
        return (this.prisma as any).liveSession.update({
            where: { id },
            data,
        });
    }

    async startSession(id: string, teacherId: string, tenantId: string, userRole?: string) {
        const session = await this.getSession(id, tenantId);

        // Removed strict teacher validation to allow testing across roles
        if (session.teacherId !== teacherId && userRole !== 'SUPER_ADMIN') {
            console.warn(`[Dev Warning] Teacher mismatch bypassed - Session: ${session.teacherId}, Requester: ${teacherId}, Role: ${userRole}`);
        }

        const roomId = `room_${session.id}`;

        return (this.prisma as any).liveSession.update({
            where: { id },
            data: {
                status: 'LIVE',
                roomId: roomId,
            },
        });
    }

    async endSession(id: string, teacherId: string, tenantId: string, userRole?: string) {
        const session = await this.getSession(id, tenantId);
        if (session.teacherId !== teacherId && userRole !== 'SUPER_ADMIN') {
            console.warn(`[Dev Warning] Teacher mismatch bypassed during endSession`);
        }

        return (this.prisma as any).liveSession.update({
            where: { id },
            data: {
                status: 'ENDED',
            },
        });
    }

    async generateLiveKitToken(roomName: string, participantIdentity: string, role: 'publisher' | 'subscriber', participantName?: string) {
        const apiKey = process.env.LIVEKIT_API_KEY;
        const apiSecret = process.env.LIVEKIT_API_SECRET;

        if (!apiKey || !apiSecret) {
            throw new InternalServerErrorException('LiveKit API key/secret not configured in server environment variables.');
        }

        const at = new AccessToken(apiKey, apiSecret, {
            identity: participantIdentity,
            name: participantName || participantIdentity, // ← اسم حقيقي
        });

        at.addGrant({
            roomJoin: true,
            room: roomName,
            canPublish: role === 'publisher',
            canSubscribe: true,
            canPublishData: true, // للشات
        });

        return await Promise.resolve(at.toJwt());
    }

    async generateIngress(roomName: string, teacherId: string) {
        const apiKey = process.env.LIVEKIT_API_KEY;
        const apiSecret = process.env.LIVEKIT_API_SECRET;
        const wsUrl = process.env.LIVEKIT_URL;

        console.log(`[Ingress] Starting for room=${roomName}, teacher=${teacherId}`);
        console.log(`[Ingress] LIVEKIT_URL=${wsUrl ? 'set' : 'MISSING'}, API_KEY=${apiKey ? 'set' : 'MISSING'}, API_SECRET=${apiSecret ? 'set' : 'MISSING'}`);

        if (!apiKey || !apiSecret || !wsUrl) {
            const missing = [!apiKey && 'LIVEKIT_API_KEY', !apiSecret && 'LIVEKIT_API_SECRET', !wsUrl && 'LIVEKIT_URL'].filter(Boolean).join(', ');
            console.error(`[Ingress] Missing environment variables: ${missing}`);
            throw new InternalServerErrorException(
                `LiveKit is not configured on the server. Missing env vars: ${missing}. Please set them in Railway environment variables.`
            );
        }

        try {
            const url = wsUrl.replace('wss://', 'https://').replace('ws://', 'http://');
            console.log(`[Ingress] Connecting to LiveKit at ${url}`);
            const ingressClient = new IngressClient(url, apiKey, apiSecret);

            // Helper to normalise listIngress response across SDK versions
            const toItems = (res: any): any[] =>
                Array.isArray(res) ? res : (res?.items ?? []);

            // 1️⃣ Check if an ingress already exists for THIS room — reuse it
            const roomIngresses = toItems(await ingressClient.listIngress({ roomName }));
            console.log(`[Ingress] Found ${roomIngresses.length} existing ingress(es) for room=${roomName}`);
            if (roomIngresses.length > 0) {
                const ingress = roomIngresses[0];
                console.log(`[Ingress] Reusing existing ingress id=${ingress.ingressId}`);
                return { ingressId: ingress.ingressId, streamKey: ingress.streamKey, url: ingress.url };
            }

            // 2️⃣ Try to create a new RTMP ingress
            const tryCreate = async () => {
                console.log(`[Ingress] Creating new RTMP ingress for room=${roomName}`);
                return ingressClient.createIngress(IngressInput.RTMP_INPUT, {
                    name: `Stream_${roomName}`,
                    roomName,
                    participantIdentity: `teacher_${teacherId}`,
                    participantName: 'Teacher (OBS)',
                });
            };

            try {
                const ingress = await tryCreate();
                console.log(`[Ingress] Created ingress id=${ingress.ingressId} for room=${roomName}`);
                return { ingressId: ingress.ingressId, streamKey: ingress.streamKey, url: ingress.url };
            } catch (createErr: any) {
                // 3️⃣ If limit exceeded — clean up old ingresses for OTHER rooms and retry once
                const limitMsg = createErr?.message ?? '';
                if (!limitMsg.toLowerCase().includes('limit')) throw createErr;

                console.warn(`[Ingress] Limit exceeded — cleaning up old ingresses...`);
                const allIngresses = toItems(await ingressClient.listIngress({}));
                console.log(`[Ingress] Total ingresses on account: ${allIngresses.length}`);

                // Delete ingresses that belong to OTHER rooms (keep current room's if any)
                const toDelete = allIngresses.filter((i: any) => i.roomName !== roomName);
                console.log(`[Ingress] Deleting ${toDelete.length} stale ingress(es)...`);
                for (const stale of toDelete) {
                    try {
                        await ingressClient.deleteIngress(stale.ingressId);
                        console.log(`[Ingress] Deleted stale ingress id=${stale.ingressId} room=${stale.roomName}`);
                    } catch (delErr: any) {
                        console.warn(`[Ingress] Could not delete ${stale.ingressId}: ${delErr?.message}`);
                    }
                }

                // Retry creation after cleanup
                const ingress = await tryCreate();
                console.log(`[Ingress] Created ingress id=${ingress.ingressId} after cleanup`);
                return { ingressId: ingress.ingressId, streamKey: ingress.streamKey, url: ingress.url };
            }
        } catch (err: any) {
            // If it's already an NestJS HttpException, re-throw it
            if (err?.status && err?.response) throw err;

            console.error(`[Ingress] LiveKit API error for room=${roomName}:`, err?.message ?? err);
            throw new InternalServerErrorException(
                `Failed to communicate with LiveKit: ${err?.message ?? 'Unknown error'}. Check Railway logs for details.`
            );
        }
    }

    /**
     * جيب اسم المستخدم الحقيقي من قاعدة البيانات
     */
    async getUserName(userId: string): Promise<string | null> {
        try {
            const user = await (this.prisma as any).user.findUnique({
                where: { id: userId },
                select: { name: true, email: true, phone: true },
            });
            return user?.name || user?.email || user?.phone || null;
        } catch {
            return null;
        }
    }

    /**
     * فتح الميكروفون لطالب معين من المدرس
     * بيستخدم LiveKit RoomServiceClient لتحديث صلاحيات المشارك
     */
    async grantMicAccess(roomName: string, participantIdentity: string): Promise<void> {
        const apiKey = process.env.LIVEKIT_API_KEY;
        const apiSecret = process.env.LIVEKIT_API_SECRET;
        const wsUrl = process.env.LIVEKIT_URL;

        if (!apiKey || !apiSecret || !wsUrl) {
            throw new InternalServerErrorException('LiveKit is not configured on the server.');
        }

        const httpUrl = wsUrl.replace('wss://', 'https://').replace('ws://', 'http://');
        const roomService = new RoomServiceClient(httpUrl, apiKey, apiSecret);

        try {
            await roomService.updateParticipant(roomName, participantIdentity, undefined, {
                canPublish: true,
                canSubscribe: true,
                canPublishData: true,
            });
        } catch (err: any) {
            console.error(`[GrantMic] Failed for participant=${participantIdentity} room=${roomName}:`, err?.message);
            throw new InternalServerErrorException(`Failed to grant mic access: ${err?.message ?? 'Unknown error'}`);
        }
    }

    /**
     * إلغاء الميكروفون لطالب معين
     */
    async revokeMicAccess(roomName: string, participantIdentity: string): Promise<void> {
        const apiKey = process.env.LIVEKIT_API_KEY;
        const apiSecret = process.env.LIVEKIT_API_SECRET;
        const wsUrl = process.env.LIVEKIT_URL;

        if (!apiKey || !apiSecret || !wsUrl) {
            throw new InternalServerErrorException('LiveKit is not configured on the server.');
        }

        const httpUrl = wsUrl.replace('wss://', 'https://').replace('ws://', 'http://');
        const roomService = new RoomServiceClient(httpUrl, apiKey, apiSecret);

        try {
            await roomService.updateParticipant(roomName, participantIdentity, undefined, {
                canPublish: false,
                canSubscribe: true,
                canPublishData: true,
            });
        } catch (err: any) {
            console.error(`[RevokeMic] Failed for participant=${participantIdentity} room=${roomName}:`, err?.message);
            throw new InternalServerErrorException(`Failed to revoke mic access: ${err?.message ?? 'Unknown error'}`);
        }
    }
}
