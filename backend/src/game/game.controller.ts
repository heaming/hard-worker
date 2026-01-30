import { Controller, Get, Post, Body } from '@nestjs/common';
import { GameService } from './game.service';

@Controller('game')
export class GameController {
  constructor(private readonly gameService: GameService) {}

  @Get('status')
  getGameStatus() {
    return this.gameService.getGameStatus();
  }

  @Post('progress')
  updateProgress(@Body() progressData: { cluesFound: string[] }) {
    return this.gameService.updateProgress(progressData);
  }

  @Get('clues')
  getClues() {
    return this.gameService.getClues();
  }
}
