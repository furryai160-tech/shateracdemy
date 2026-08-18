export class CreatePostDto {
    title: string;
    content: string;
    images?: string[];
    voiceUrl?: string;
    whiteboardData?: string;
    categoryId: string;
    subject?: string;
    gradeLevel?: string;
    tags?: string[];
    isAnonymous?: boolean;
    generateAiHint?: boolean;
}
