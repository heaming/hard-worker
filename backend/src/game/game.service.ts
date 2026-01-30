import { Injectable } from '@nestjs/common';

@Injectable()
export class GameService {
  private gameState = {
    cluesFound: [] as string[],
    suspicionLevel: 0,
    gamePhase: 'investigation',
  };

  getGameStatus() {
    return {
      status: 'active',
      phase: this.gameState.gamePhase,
      suspicionLevel: this.gameState.suspicionLevel,
      cluesFound: this.gameState.cluesFound.length,
      systemTime: new Date().toISOString(),
      warning: this.gameState.suspicionLevel > 50 
        ? 'They are watching you...' 
        : null,
    };
  }

  updateProgress(progressData: { cluesFound: string[] }) {
    this.gameState.cluesFound = progressData.cluesFound;
    this.gameState.suspicionLevel += 10;

    // 단서를 많이 찾으면 게임 페이즈 변경
    if (this.gameState.cluesFound.length >= 3) {
      this.gameState.gamePhase = 'revelation';
    }

    return {
      success: true,
      message: 'Progress updated',
      gameState: this.gameState,
    };
  }

  getClues() {
    const allClues = [
      {
        id: 'meeting_notes',
        title: 'Meeting Notes',
        location: '/documents/meeting_notes.txt',
        hint: 'Strange incidents on night shift',
        discovered: false,
      },
      {
        id: 'project_midnight',
        title: 'Project Midnight',
        location: '/projects/PROJECT_MIDNIGHT.txt',
        hint: 'The truth about overtime',
        discovered: false,
      },
      {
        id: 'security_log',
        title: 'Security Access Log',
        location: '/security/access_log.txt',
        hint: 'Unauthorized access at night',
        discovered: false,
      },
      {
        id: 'camera_warning',
        title: 'Camera Footage Warning',
        location: '/security/camera_footage/WARNING.txt',
        hint: 'Something happened between 2-4 AM',
        discovered: false,
      },
      {
        id: 'anonymous_email',
        title: 'Anonymous Warning Email',
        location: '/messages (ID: 4)',
        hint: 'Someone is trying to warn you',
        discovered: false,
      },
      {
        id: 'jenny_message',
        title: "Jenny's Concerns",
        location: '/messages (ID: 6)',
        hint: 'A colleague noticed something wrong',
        discovered: false,
      },
    ];

    return {
      total: allClues.length,
      clues: allClues,
      hint: 'The truth is hidden in the files and messages...',
    };
  }
}
