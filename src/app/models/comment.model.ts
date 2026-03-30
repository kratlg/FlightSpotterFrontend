export interface Comment {
  id: string;
  spotId: string;
  userId: string;
  username: string;
  displayName: string | null;
  content: string;
  createdAt: string;
}

export interface CommentRequest {
  content: string;
}
