import { Controller, Get, Post, Put, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: { username: string; password: string }) {
    const { username, password } = body;
    
    if (!username || !password) {
      return {
        success: false,
        message: '아이디와 비밀번호를 입력해주세요.',
      };
    }

    try {
      const { user, isNewUser } = await this.usersService.loginOrRegister(username, password);
      
      return {
        success: true,
        username: user.username,
        isNewUser,
        message: isNewUser ? '계정이 생성되었습니다.' : '로그인 성공',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || '로그인에 실패했습니다.',
      };
    }
  }

  @Post('check-username')
  async checkUsername(@Body() body: { username: string }) {
    const { username } = body;
    
    if (!username) {
      return { available: false, message: '아이디를 입력해주세요.' };
    }

    // 유효성 검사
    if (!this.usersService.validateUsername(username)) {
      return {
        available: false,
        message: '아이디는 한글, 영어, 숫자만 사용 가능하며 2-20자여야 합니다.',
      };
    }

    // 중복 체크
    const existingUser = await this.usersService.findOne(username);
    if (existingUser) {
      return { available: false, message: '이미 사용 중인 아이디입니다.' };
    }

    return { available: true, message: '사용 가능한 아이디입니다.' };
  }

  @Get(':username')
  async getUser(@Param('username') username: string) {
    const user = await this.usersService.findOne(username);
    if (!user) {
      return { exists: false };
    }
    return {
      exists: true,
      username: user.username,
      gameState: user.gameState ? JSON.parse(user.gameState) : null,
      readNotices: user.readNotices ? JSON.parse(user.readNotices) : [],
      readMessages: user.readMessages ? JSON.parse(user.readMessages) : [],
      disappearedMessages: user.disappearedMessages ? JSON.parse(user.disappearedMessages) : [],
    };
  }

  @Post(':username/game-state')
  async updateGameState(
    @Param('username') username: string,
    @Body() gameState: any,
  ) {
    await this.usersService.updateGameState(username, gameState);
    return { success: true };
  }

  @Get(':username/game-state')
  async getGameState(@Param('username') username: string) {
    const gameState = await this.usersService.getGameState(username);
    return { gameState };
  }

  @Get(':username/read-notices')
  async getReadNotices(@Param('username') username: string) {
    const readNotices = await this.usersService.getReadNotices(username);
    return { readNotices: Array.from(readNotices) };
  }

  @Post(':username/read-notices')
  async addReadNotice(
    @Param('username') username: string,
    @Body() body: { noticeId: string },
  ) {
    await this.usersService.addReadNotice(username, body.noticeId);
    return { success: true };
  }

  @Put(':username/read-notices')
  async updateReadNotices(
    @Param('username') username: string,
    @Body() body: { noticeIds: string[] },
  ) {
    await this.usersService.updateReadNotices(username, body.noticeIds);
    return { success: true };
  }

  @Get(':username/read-messages')
  async getReadMessages(@Param('username') username: string) {
    const readMessages = await this.usersService.getReadMessages(username);
    return { readMessages: Array.from(readMessages) };
  }

  @Post(':username/read-messages')
  async addReadMessage(
    @Param('username') username: string,
    @Body() body: { messageId: number },
  ) {
    await this.usersService.addReadMessage(username, body.messageId);
    return { success: true };
  }

  @Put(':username/read-messages')
  async updateReadMessages(
    @Param('username') username: string,
    @Body() body: { messageIds: number[] },
  ) {
    await this.usersService.updateReadMessages(username, body.messageIds);
    return { success: true };
  }

  @Get(':username/disappeared-messages')
  async getDisappearedMessages(@Param('username') username: string) {
    const disappearedMessages = await this.usersService.getDisappearedMessages(username);
    return { disappearedMessages: Array.from(disappearedMessages) };
  }

  @Post(':username/disappeared-messages')
  async addDisappearedMessage(
    @Param('username') username: string,
    @Body() body: { messageId: number },
  ) {
    await this.usersService.addDisappearedMessage(username, body.messageId);
    return { success: true };
  }

  @Put(':username/disappeared-messages')
  async updateDisappearedMessages(
    @Param('username') username: string,
    @Body() body: { messageIds: number[] },
  ) {
    await this.usersService.updateDisappearedMessages(username, body.messageIds);
    return { success: true };
  }

  @Post(':username/reset')
  async resetUserData(@Param('username') username: string) {
    await this.usersService.resetUserData(username);
    return { success: true };
  }

  @Post(':username/reset-password')
  async resetPassword(
    @Param('username') username: string,
    @Body() body: { newPassword: string },
  ) {
    try {
      await this.usersService.resetPassword(username, body.newPassword);
      return {
        success: true,
        message: '비밀번호가 재설정되었습니다.',
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || '비밀번호 재설정에 실패했습니다.',
      };
    }
  }
}
