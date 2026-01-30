import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { MessagesService, Message } from './messages.service';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  getAllMessages(): { total: number; unread: number; messages: Message[] } {
    return this.messagesService.getAllMessages();
  }

  @Get(':id')
  getMessage(@Param('id') id: string): Message {
    return this.messagesService.getMessage(parseInt(id));
  }

  @Post('mark-read')
  markAsRead(@Body() data: { messageId: number }) {
    return this.messagesService.markAsRead(data.messageId);
  }
}
