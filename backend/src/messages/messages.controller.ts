import { Controller, Get, Param, Post, Body, Query, Put, Delete } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { Message } from './entities/message.entity';

@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  async getAllMessages(
    @Query('chapter') chapter: string,
    @Query('disappearedIds') disappearedIds?: string,
  ) {
    const chapterNum = chapter ? parseInt(chapter) : 1;
    const disappearedIdsArray = disappearedIds 
      ? disappearedIds.split(',').map(id => parseInt(id.trim())).filter(id => !isNaN(id))
      : [];
    return this.messagesService.getAllMessages(chapterNum, disappearedIdsArray);
  }

  @Get(':id')
  async getMessage(@Param('id') id: string) {
    return this.messagesService.getMessage(parseInt(id));
  }

  @Post('mark-read')
  async markAsRead(@Body() data: { messageId: number }) {
    return this.messagesService.markAsRead(data.messageId);
  }

  @Post()
  async createMessage(@Body() messageData: Partial<Message>) {
    return this.messagesService.create(messageData);
  }

  @Put(':id')
  async updateMessage(@Param('id') id: string, @Body() messageData: Partial<Message>) {
    return this.messagesService.update(parseInt(id), messageData);
  }

  @Delete(':id')
  async deleteMessage(@Param('id') id: string) {
    await this.messagesService.delete(parseInt(id));
    return { success: true };
  }
}
