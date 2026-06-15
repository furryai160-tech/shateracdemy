import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleAuth } from 'google-auth-library';


/**
 * Google Indexing API + IndexNow Service
 * ─────────────────────────────────────────────────────────────────────────────
 * بيبعت URLs لـ Google و Bing عشان يندكسوها فوراً بدون ما ننتظر الـ crawler
 *
 * يدعم طريقتين:
 * 1. Google Indexing API  – بيحتاج API Key أو Service Account
 * 2. IndexNow             – بيشتغل مع Bing + Yandex + Seznam بدون auth
 */
@Injectable()
export class IndexingService {
    private readonly logger = new Logger(IndexingService.name);

    private readonly BASE_DOMAIN: string;
    private readonly PROTOCOL: string;
    private readonly INDEXNOW_KEY: string;
    private googleAuth: GoogleAuth | null = null;

    constructor(private readonly config: ConfigService) {
        this.BASE_DOMAIN = this.config.get('SITE_DOMAIN') || 'alshateracademy.com';
        this.PROTOCOL    = this.config.get('NODE_ENV') === 'production' ? 'https' : 'http';
        this.INDEXNOW_KEY    = this.config.get('INDEXNOW_KEY') || 'shateracademy-indexnow-key';

        // تهيئة Google Service Account
        if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
            this.googleAuth = new GoogleAuth({
                scopes: ['https://www.googleapis.com/auth/indexing'],
            });
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // PUBLIC API
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * بيبعت URL واحد لـ Google و Bing زي ما اتعمل العملية
     */
    async notifyUrl(url: string, type: 'URL_UPDATED' | 'URL_DELETED' = 'URL_UPDATED') {
        const results = await Promise.allSettled([
            this.pingGoogle(url, type),
            this.pingIndexNow([url]),
        ]);

        return {
            url,
            google: results[0].status === 'fulfilled' ? results[0].value : { error: (results[0] as any).reason?.message },
            indexNow: results[1].status === 'fulfilled' ? results[1].value : { error: (results[1] as any).reason?.message },
        };
    }

    /**
     * بيبعت كل URLs المدرس لما بيتعمل أو بيتعدّل
     */
    async notifyTeacher(subdomain: string, tenantId: string) {
        const urls = this.buildTeacherUrls(subdomain, tenantId);
        this.logger.log(`📡 Indexing ${urls.length} URLs for teacher: ${subdomain}`);

        const results = await Promise.allSettled([
            // Google - كل URL لوحده (الـ API بتقدم على URL واحد في كل request)
            ...urls.map(u => this.pingGoogle(u, 'URL_UPDATED')),
            // IndexNow - ممكن تبعت batch
            this.pingIndexNow(urls),
        ]);

        const summary = {
            subdomain,
            tenantId,
            urls,
            success: results.filter(r => r.status === 'fulfilled').length,
            failed:  results.filter(r => r.status === 'rejected').length,
        };

        this.logger.log(`✅ Indexing done: ${summary.success} success, ${summary.failed} failed`);
        return summary;
    }

    /**
     * بيبعت كل المدرسين دفعة واحدة (للأدمن)
     */
    async notifyAllTeachers(teachers: Array<{ subdomain: string; id: string }>) {
        this.logger.log(`📡 Batch indexing ${teachers.length} teachers...`);
        const results: any[] = [];

        // نبعتهم بـ delay بين كل مدرس عشان ما نحصلش rate limited من Google
        for (const teacher of teachers) {
            const result = await this.notifyTeacher(teacher.subdomain, teacher.id);
            results.push(result);
            await this.delay(300); // 300ms بين كل مدرس
        }

        return {
            total: teachers.length,
            results,
            sentAt: new Date().toISOString(),
        };
    }

    // ─────────────────────────────────────────────────────────────────────────
    // GOOGLE INDEXING API
    // ─────────────────────────────────────────────────────────────────────────

    private async pingGoogle(url: string, type: 'URL_UPDATED' | 'URL_DELETED') {
        if (!this.googleAuth) {
            this.logger.warn('⚠️  GOOGLE_APPLICATION_CREDENTIALS not set – skipping Google ping');
            return { skipped: true, reason: 'No Service Account JSON found' };
        }

        const endpoint = 'https://indexing.googleapis.com/v3/urlNotifications:publish';

        try {
            // الحصول على التوكن من الـ Service Account تلقائياً
            const client = await this.googleAuth.getClient();
            const token = await client.getAccessToken();

            const res = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token.token}`,
                },
                body: JSON.stringify({ url, type }),
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                this.logger.warn(`⚠️  Google indexing failed for ${url}: ${res.status} – ${JSON.stringify(data)}`);
                return { ok: false, status: res.status, data };
            }

            this.logger.log(`✅ Google indexed: ${url}`);
            return { ok: true, status: res.status, data };
        } catch (err: any) {
            this.logger.error(`❌ Google ping error: ${err.message}`);
            return { ok: false, error: err.message };
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // INDEXNOW (Bing + Yandex + Seznam) – no auth needed
    // ─────────────────────────────────────────────────────────────────────────

    private async pingIndexNow(urls: string[]) {
        const host = this.BASE_DOMAIN;

        // أبعتها لـ Bing (بيشاركها مع بقية محركات IndexNow تلقائياً)
        const endpoint = 'https://www.bing.com/indexnow';

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json; charset=utf-8' },
                body: JSON.stringify({
                    host,
                    key: this.INDEXNOW_KEY,
                    keyLocation: `${this.PROTOCOL}://${host}/${this.INDEXNOW_KEY}.txt`,
                    urlList: urls,
                }),
            });

            if (res.ok || res.status === 202) {
                this.logger.log(`✅ IndexNow accepted ${urls.length} URLs`);
                return { ok: true, status: res.status, urls };
            }

            const text = await res.text().catch(() => '');
            this.logger.warn(`⚠️  IndexNow response ${res.status}: ${text}`);
            return { ok: false, status: res.status, text };
        } catch (err: any) {
            this.logger.error(`❌ IndexNow error: ${err.message}`);
            return { ok: false, error: err.message };
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * بيبني كل URLs الخاصة بمدرس معين
     */
    private buildTeacherUrls(subdomain: string, tenantId: string): string[] {
        const p  = this.PROTOCOL;
        const d  = this.BASE_DOMAIN;

        return [
            // 1. الـ subdomain الرئيسي (canonical)
            `${p}://${subdomain}.${d}`,
            // 2. صفحة SEO بالـ subdomain على الدومين الرئيسي
            `${p}://${d}/teacher/${subdomain}`,
            // 3. صفحة بالـ ID الفريد
            `${p}://${d}/teacher/id/${tenantId}`,
        ];
    }

    private delay(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
