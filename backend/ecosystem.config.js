// ecosystem.config.js — PM2 configuration for production
module.exports = {
  apps: [
    {
      name: 'shater-academy-backend',
      script: 'dist/main.js',
      instances: 1,           // واحد فقط لأن WhatsApp session لا تتشارك
      exec_mode: 'fork',
      
      // ─── إعادة التشغيل التلقائية ────────────
      autorestart: true,
      watch: false,           // لا تراقب الملفات في production
      max_memory_restart: '1G',
      restart_delay: 5000,    // انتظر 5 ثواني قبل إعادة التشغيل
      max_restarts: 20,       // أقصى عدد محاولات إعادة التشغيل
      min_uptime: '30s',      // يعتبر stable لو شغل 30 ثانية

      // ─── متغيرات البيئة ──────────────────────
      env: {
        NODE_ENV: 'production',
        PUPPETEER_SKIP_DOWNLOAD: 'true',
        PUPPETEER_EXECUTABLE_PATH: '/usr/bin/chromium',
      },

      // ─── السجلات ─────────────────────────────
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      error_file: '/app/logs/error.log',
      out_file: '/app/logs/out.log',
      merge_logs: true,

      // ─── إشارات الإيقاف الآمن ────────────────
      kill_timeout: 10000,    // أعطِ 10 ثواني للإغلاق النظيف
      listen_timeout: 10000,
    },
  ],
};
