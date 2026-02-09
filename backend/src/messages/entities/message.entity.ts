import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  from: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  fromTeam: string | null;

  @Column({ type: 'varchar', length: 500 })
  subject: string;

  @Column({ type: 'varchar', length: 50 })
  date: string;

  @Column({ type: 'text' })
  preview: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ type: 'boolean', default: false })
  read: boolean;

  @Column({ type: 'boolean', default: false })
  suspicious: boolean;

  // 단계별 표시 (1-7)
  @Column({ type: 'integer', nullable: true })
  stage: number;

  // 특수 효과 설정 (JSON)
  @Column({ type: 'text', nullable: true })
  effects: string; // JSON string: { replyDisabled, autoAppend, cannotDelete, profileMissing, grayedOut, contentDisappears, lastSeen, disappearsOnNextVisit }

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
