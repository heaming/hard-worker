import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // 아이디 유효성 검사 (한글, 영어, 숫자만 허용)
  validateUsername(username: string): boolean {
    // 한글, 영어, 숫자만 허용 (특수문자 제외)
    const pattern = /^[가-힣a-zA-Z0-9]+$/;
    return pattern.test(username) && username.length >= 2 && username.length <= 20;
  }

  // 비밀번호 유효성 검사
  validatePassword(password: string): boolean {
    return password.length >= 4 && password.length <= 100;
  }

  // 비밀번호 해시 생성
  async hashPassword(password: string): Promise<string> {
    const saltRounds = 10;
    try {
      const hash = await bcrypt.hash(password, saltRounds);
      console.log(`[UserService] hashPassword: 해시 생성 완료, 길이: ${hash.length}`);
      return hash;
    } catch (error) {
      console.error('[UserService] hashPassword 에러:', error);
      throw error;
    }
  }

  // 비밀번호 검증
  async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    if (!hashedPassword || !password) {
      console.log('[UserService] comparePassword: 비밀번호 또는 해시가 없습니다.');
      return false;
    }
    
    try {
      const result = await bcrypt.compare(password, hashedPassword);
      console.log(`[UserService] comparePassword 결과: ${result}, 해시 길이: ${hashedPassword.length}, 해시 시작: ${hashedPassword.substring(0, 10)}...`);
      return result;
    } catch (error) {
      console.error('[UserService] comparePassword 에러:', error);
      return false;
    }
  }

  // 로그인 또는 회원가입
  async loginOrRegister(username: string, password: string): Promise<{ user: User; isNewUser: boolean }> {
    // 아이디 유효성 검사
    if (!this.validateUsername(username)) {
      throw new BadRequestException('아이디는 한글, 영어, 숫자만 사용 가능하며 2-20자여야 합니다.');
    }

    // 비밀번호 유효성 검사
    if (!this.validatePassword(password)) {
      throw new BadRequestException('비밀번호는 4-100자여야 합니다.');
    }

    // 기존 사용자 확인
    let user = await this.userRepository.findOne({ where: { username } });
    
    if (user) {
      // 기존 사용자: 비밀번호 검증
      if (!user.password || user.password.trim() === '') {
        console.log(`[UserService] 기존 사용자 ${username}의 비밀번호가 없어 새로 설정합니다.`);
        const hashedPassword = await this.hashPassword(password);
        user.password = hashedPassword;
        await this.userRepository.save(user);
        return { user, isNewUser: false };
      }
      
      // 비밀번호가 있는 경우 검증
      console.log(`[UserService] 사용자 ${username}의 비밀번호 검증 중...`);
      console.log(`[UserService] 입력된 비밀번호 길이: ${password.length}`);
      console.log(`[UserService] 저장된 해시 길이: ${user.password.length}`);
      
      const isPasswordValid = await this.comparePassword(password, user.password);
      if (!isPasswordValid) {
        console.log(`[UserService] 비밀번호 검증 실패: ${username}`);
        throw new UnauthorizedException('아이디 또는 비밀번호가 올바르지 않습니다.');
      }
      console.log(`[UserService] 비밀번호 검증 성공: ${username}`);
      return { user, isNewUser: false };
    } else {
      // 새 사용자: 계정 생성
      const hashedPassword = await this.hashPassword(password);
      user = this.userRepository.create({
        username,
        password: hashedPassword,
        isActive: true,
        gameState: null as string | null,
        readNotices: JSON.stringify([]),
        readMessages: JSON.stringify([]),
        disappearedMessages: JSON.stringify([]),
      });
      await this.userRepository.save(user);
      return { user, isNewUser: true };
    }
  }

  async findOrCreate(username: string): Promise<User> {
    let user = await this.userRepository.findOne({ where: { username } });
    
    if (!user) {
      // 비밀번호 없이 생성하는 경우 (레거시 호환)
      // 실제로는 loginOrRegister를 사용해야 함
      throw new BadRequestException('비밀번호가 필요합니다. 로그인 API를 사용하세요.');
    }
    
    return user;
  }

  async findOne(username: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { username } });
  }

  async updateGameState(username: string, gameState: any): Promise<User> {
    const user = await this.findOne(username);
    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }
    user.gameState = JSON.stringify(gameState);
    await this.userRepository.save(user);
    return user;
  }

  async getGameState(username: string): Promise<any | null> {
    const user = await this.findOne(username);
    if (!user || !user.gameState) {
      return null;
    }
    try {
      return JSON.parse(user.gameState);
    } catch (e) {
      return null;
    }
  }

  async updateReadNotices(username: string, noticeIds: string[]): Promise<User> {
    const user = await this.findOne(username);
    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }
    user.readNotices = JSON.stringify(noticeIds);
    await this.userRepository.save(user);
    return user;
  }

  async getReadNotices(username: string): Promise<Set<string>> {
    const user = await this.findOne(username);
    if (!user || !user.readNotices) {
      return new Set<string>();
    }
    try {
      const ids = JSON.parse(user.readNotices) as string[];
      return new Set(ids);
    } catch (e) {
      return new Set<string>();
    }
  }

  async addReadNotice(username: string, noticeId: string): Promise<User> {
    const readNotices = await this.getReadNotices(username);
    readNotices.add(noticeId);
    return this.updateReadNotices(username, Array.from(readNotices));
  }

  async updateReadMessages(username: string, messageIds: number[]): Promise<User> {
    const user = await this.findOne(username);
    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }
    user.readMessages = JSON.stringify(messageIds);
    await this.userRepository.save(user);
    return user;
  }

  async getReadMessages(username: string): Promise<Set<number>> {
    const user = await this.findOne(username);
    if (!user || !user.readMessages) {
      return new Set<number>();
    }
    try {
      const ids = JSON.parse(user.readMessages) as number[];
      return new Set(ids);
    } catch (e) {
      return new Set<number>();
    }
  }

  async addReadMessage(username: string, messageId: number): Promise<User> {
    const readMessages = await this.getReadMessages(username);
    readMessages.add(messageId);
    return this.updateReadMessages(username, Array.from(readMessages));
  }

  async updateDisappearedMessages(username: string, messageIds: number[]): Promise<User> {
    const user = await this.findOne(username);
    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }
    user.disappearedMessages = JSON.stringify(messageIds);
    await this.userRepository.save(user);
    return user;
  }

  async getDisappearedMessages(username: string): Promise<Set<number>> {
    const user = await this.findOne(username);
    if (!user || !user.disappearedMessages) {
      return new Set<number>();
    }
    try {
      const ids = JSON.parse(user.disappearedMessages) as number[];
      return new Set(ids);
    } catch (e) {
      return new Set<number>();
    }
  }

  async addDisappearedMessage(username: string, messageId: number): Promise<User> {
    const disappearedMessages = await this.getDisappearedMessages(username);
    disappearedMessages.add(messageId);
    return this.updateDisappearedMessages(username, Array.from(disappearedMessages));
  }

  async resetUserData(username: string): Promise<User> {
    const user = await this.findOne(username);
    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }
    user.gameState = null;
    user.readNotices = JSON.stringify([]);
    user.readMessages = JSON.stringify([]);
    user.disappearedMessages = JSON.stringify([]);
    await this.userRepository.save(user);
    return user;
  }

  // 비밀번호 재설정
  async resetPassword(username: string, newPassword: string): Promise<User> {
    const user = await this.findOne(username);
    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }

    // 비밀번호 유효성 검사
    if (!this.validatePassword(newPassword)) {
      throw new BadRequestException('비밀번호는 4-100자여야 합니다.');
    }

    // 새 비밀번호 해시 생성 및 저장
    const hashedPassword = await this.hashPassword(newPassword);
    user.password = hashedPassword;
    await this.userRepository.save(user);
    
    console.log(`[UserService] 비밀번호 재설정 완료: ${username}`);
    return user;
  }
}
