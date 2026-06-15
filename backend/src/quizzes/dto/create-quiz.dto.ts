
export class CreateQuizDto {
    title: string;
    description?: string;

    // ── ربط بالدرس أو امتحان مستقل ───────────────
    lessonId?: string;
    isStandalone?: boolean;
    tenantId?: string; // مطلوب للامتحانات المستقلة

    // ── إعدادات الامتحان ──────────────────────────
    maxAttempts?: number; // 0 = غير محدود، 1 = مرة واحدة
    showResults?: boolean;
    showCorrectAnswers?: boolean;

    questions: any; // JSON structure for questions
}
