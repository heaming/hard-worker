import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Message } from './entities/message.entity';

export interface MessageEffects {
  replyDisabled?: boolean;
  autoAppend?: { delay: number; content: string; from: string };
  cannotDelete?: boolean;
  profileMissing?: boolean;
  grayedOut?: boolean;
  contentDisappears?: boolean;
  lastSeen?: string;
  disappearsOnNextVisit?: boolean;
}

@Injectable()
export class MessagesService {
  constructor(
    @InjectRepository(Message)
    private messageRepository: Repository<Message>,
  ) {}

  async getAllMessages(chapter: number, disappearedMessageIds: number[] = []): Promise<{
    total: number;
    unread: number;
    messages: Message[];
  }> {
    // 현재 챕터 이하의 모든 stage 메시지 가져오기
    // 특수 효과가 없는 한 메시지는 계속 유지되어야 함
    const queryBuilder = this.messageRepository.createQueryBuilder('message');

    // Chapter 5 이상은 모든 stage 표시, 그 외에는 현재 챕터 이하만
    if (chapter < 5) {
      queryBuilder.where('message.stage IS NULL OR message.stage <= :chapter', { chapter });
    }
    // Chapter 5 이상은 조건 없이 모든 메시지 표시

    queryBuilder.orderBy('message.date', 'DESC').addOrderBy('message.id', 'ASC');

    const allMessages = await queryBuilder.getMany();

    // 사라진 메시지 필터링 (특수 효과로 사라진 메시지만)
    const filteredMessages = allMessages.filter((m) => !disappearedMessageIds.includes(m.id));

    return {
      total: filteredMessages.length,
      unread: filteredMessages.filter((m) => !m.read).length,
      messages: filteredMessages,
    };
  }

  async getMessage(id: number): Promise<Message> {
    const message = await this.messageRepository.findOne({ where: { id } });
    if (!message) {
      throw new NotFoundException(`Message with ID ${id} not found`);
    }
    return message;
  }

  async markAsRead(messageId: number): Promise<{ success: boolean; message: string }> {
    const message = await this.messageRepository.findOne({ where: { id: messageId } });
    if (!message) {
      throw new NotFoundException(`Message with ID ${messageId} not found`);
    }
    message.read = true;
    await this.messageRepository.save(message);
    return {
      success: true,
      message: 'Message marked as read',
    };
  }

  async create(messageData: Partial<Message>): Promise<Message> {
    const message = this.messageRepository.create(messageData);
    return this.messageRepository.save(message);
  }

  async update(id: number, messageData: Partial<Message>): Promise<Message> {
    await this.messageRepository.update(id, messageData);
    return this.getMessage(id);
  }

  async delete(id: number): Promise<void> {
    await this.messageRepository.delete(id);
  }
}
