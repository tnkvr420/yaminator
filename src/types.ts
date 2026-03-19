export interface VideoProject {
  id: string;
  uid: string;
  createdAt: string;
  userIntent?: string;
  optimizedPrompt?: string;
  videoUri: string;
  reviewFeedback?: string;
}
