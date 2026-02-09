import { Controller, Get, Param, Post, Body, Delete, Put, Query } from '@nestjs/common';
import { NoticesService } from './notices.service';
import { Notice } from './entities/notice.entity';

@Controller('notices')
export class NoticesController {
  constructor(private readonly noticesService: NoticesService) {}

  @Get()
  async getAllNotices(
    @Query('chapter') chapter?: string,
    @Query('agreedToHardWorker') agreedToHardWorker?: string,
    @Query('readNotices') readNotices?: string,
    @Query('startTime') startTime?: string,
  ) {
    // 쿼리 파라미터에서 gameState 구성
    const gameState = {
      currentChapter: chapter ? parseInt(chapter) : 1,
      playerActions: {
        agreedToHardWorker: agreedToHardWorker === 'true',
        readNotices: readNotices ? parseInt(readNotices) : 0,
      },
      startTime: startTime ? parseInt(startTime) : Date.now(),
    };
    const notices = await this.noticesService.findAll(gameState);
    return notices;
  }

  @Get(':id')
  async getNotice(@Param('id') id: string) {
    return this.noticesService.findOne(id);
  }

  @Post()
  async createNotice(@Body() noticeData: Partial<Notice>) {
    return this.noticesService.create(noticeData);
  }

  @Put(':id')
  async updateNotice(@Param('id') id: string, @Body() noticeData: Partial<Notice>) {
    return this.noticesService.update(id, noticeData);
  }

  @Delete(':id')
  async deleteNotice(@Param('id') id: string) {
    await this.noticesService.delete(id);
    return { success: true };
  }
}
