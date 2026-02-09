import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column()
  password: string; // bcrypt로 암호화된 비밀번호

  @Column({ default: true })
  isActive: boolean;

  // 게임 상태 (JSON)
  @Column({ type: 'text', nullable: true })
  gameState: string | null; // JSON string

  // 읽은 공지사항 ID 목록 (JSON)
  @Column({ type: 'text', nullable: true })
  readNotices: string; // JSON string: string[]

  // 읽은 메시지 ID 목록 (JSON)
  @Column({ type: 'text', nullable: true })
  readMessages: string; // JSON string: number[]

  // 사라진 메시지 ID 목록 (JSON) - 특수 효과로 사라진 메시지
  @Column({ type: 'text', nullable: true })
  disappearedMessages: string; // JSON string: number[]

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
