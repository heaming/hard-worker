import { Injectable, NotFoundException } from '@nestjs/common';

export interface Message {
  id: number;
  from: string;
  subject: string;
  date: string;
  content: string;
  read: boolean;
  suspicious: boolean;
}

@Injectable()
export class MessagesService {
  private messages: Message[] = [
    {
      id: 1,
      from: 'hr@hardworker.corp',
      subject: 'Welcome to Hard Worker Corp!',
      date: '2024-01-10',
      content: 'Welcome message content...',
      read: false,
      suspicious: false,
    },
    {
      id: 2,
      from: 'unknown@[REDACTED]',
      subject: 'GET OUT',
      date: '2024-01-27',
      content: 'Warning message...',
      read: false,
      suspicious: true,
    },
  ];

  getAllMessages() {
    return {
      total: this.messages.length,
      unread: this.messages.filter((m) => !m.read).length,
      messages: this.messages,
    };
  }

  getMessage(id: number) {
    const message = this.messages.find((m) => m.id === id);
    if (!message) {
      throw new NotFoundException(`Message with ID ${id} not found`);
    }
    return message;
  }

  markAsRead(messageId: number) {
    const message = this.messages.find((m) => m.id === messageId);
    if (!message) {
      throw new NotFoundException(`Message with ID ${messageId} not found`);
    }
    message.read = true;
    return {
      success: true,
      message: 'Message marked as read',
    };
  }
}
