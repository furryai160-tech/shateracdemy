export class CreateCommentDto {
    content: string;
    images?: string[];
    voiceUrl?: string;
    whiteboardData?: string;
    parentId?: string;
}
