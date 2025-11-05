
export interface ChatMessage {
  sender: 'user' | 'ai';
  type: 'problem' | 'step' | 'explanation' | 'request' | 'error';
  content: string;
}
