export class VoteDto {
    type: 'UPVOTE' | 'DOWNVOTE';
    postId?: string;
    commentId?: string;
}
