import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notice } from './entities/notice.entity';

export interface NoticeShowConditions {
  minChapter?: number;
  maxChapter?: number;
  nightOnly?: boolean;
  requiresAgreement?: boolean;
  elapsedMinutes?: number;
  readNotices?: number;
  [key: string]: any;
}

@Injectable()
export class NoticesService {
  constructor(
    @InjectRepository(Notice)
    private noticeRepository: Repository<Notice>,
  ) {}

  async findAll(gameState: any): Promise<Notice[]> {
    const { playerActions, currentChapter, startTime } = gameState;
    const now = Date.now();
    const elapsedMinutes = (now - startTime) / 1000 / 60;
    const hour = new Date().getHours();
    const isNight = hour >= 22 || hour < 6;

    // 모든 공지 가져오기
    const allNotices = await this.noticeRepository.find({
      order: { date: 'DESC' },
    });

    // 조건에 맞는 공지만 필터링
    return allNotices.filter((notice) => {
      if (!notice.showConditions) return true;

      try {
        const conditions: NoticeShowConditions = JSON.parse(notice.showConditions);

        // Chapter 조건
        if (conditions.minChapter !== undefined && currentChapter < conditions.minChapter) {
          return false;
        }
        if (conditions.maxChapter !== undefined && currentChapter > conditions.maxChapter) {
          return false;
        }

        // 야간 전용
        if (conditions.nightOnly && !isNight) {
          return false;
        }

        // 동의 필요
        if (conditions.requiresAgreement && !playerActions.agreedToHardWorker) {
          return false;
        }

        // 경과 시간
        if (conditions.elapsedMinutes !== undefined && elapsedMinutes < conditions.elapsedMinutes) {
          return false;
        }

        // 읽은 공지 수
        if (conditions.readNotices !== undefined && playerActions.readNotices < conditions.readNotices) {
          return false;
        }

        return true;
      } catch (e) {
        // JSON 파싱 실패 시 기본적으로 표시
        return true;
      }
    });
  }

  async findOne(id: string): Promise<Notice | null> {
    return this.noticeRepository.findOne({ where: { id } });
  }

  async create(noticeData: Partial<Notice>): Promise<Notice> {
    const notice = this.noticeRepository.create(noticeData);
    return this.noticeRepository.save(notice);
  }

  async update(id: string, noticeData: Partial<Notice>): Promise<Notice> {
    await this.noticeRepository.update(id, noticeData);
    const notice = await this.findOne(id);
    if (!notice) {
      throw new Error(`Notice with id ${id} not found`);
    }
    return notice;
  }

  async delete(id: string): Promise<void> {
    await this.noticeRepository.delete(id);
  }
}
