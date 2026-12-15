import { runChat, type ChatInput } from './index'

export function sendChatMessage({
  level = 'A1',
  language = 'inglés',
  topic,
  messages,
  roleplay,
}: Partial<ChatInput> & Pick<ChatInput, 'messages'>): Promise<string> {
  return runChat({ level, language, topic, messages, roleplay })
}
