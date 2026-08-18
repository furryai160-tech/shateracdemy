export class CreateBlogPostDto {
    title: string;
    content: string;
    coverImage?: string;
    images?: string[];
    category?: string;
    isPinned?: boolean;
    isPublished?: boolean;
}
