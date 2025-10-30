
export type Role = 'user' | 'bot' | 'employee';

export interface Message {
  id: number;
  role: Role;
  text: string;
}