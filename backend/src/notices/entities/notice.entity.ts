import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('notices')
export class Notice {
  @PrimaryColumn({ type: 'varchar', length: 100 })
  id: string;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'varchar', length: 255 })
  author: string;

  @Column({ type: 'varchar', length: 50 })
  date: string;

  @Column({ type: 'varchar', length: 100 })
  category: string;

  @Column({ type: 'boolean', default: false })
  important: boolean;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'boolean', default: false })
  requiresAgreement: boolean;

  // 단계별 표시 조건 (JSON)
  @Column({ type: 'text', nullable: true })
  showConditions: string; // JSON string: { minChapter, maxChapter, nightOnly, requiresAgreement, elapsedMinutes, readNotices, etc. }

  @Column({ type: 'boolean', default: false })
  nightOnly: boolean;

  @Column({ type: 'boolean', default: false })
  unreadable: boolean;

  // 특수 효과 설정 (JSON)
  @Column({ type: 'text', nullable: true })
  effects: string; // JSON string: { contentDisappears, deletedSections, etc. }

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
