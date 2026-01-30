import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class FilesService {
  private lockedFiles = new Set(['PROJECT_MIDNIGHT.txt']);

  listFiles(path: string) {
    // 실제로는 데이터베이스나 파일 시스템을 사용
    // 여기서는 간단한 예제를 위해 하드코딩
    const fileStructure = {
      '/': [
        { name: 'documents', type: 'folder' },
        { name: 'projects', type: 'folder' },
        { name: 'security', type: 'folder' },
      ],
    };

    return {
      path,
      files: fileStructure[path] || [],
    };
  }

  getFileContent(filePath: string) {
    if (this.lockedFiles.has(filePath)) {
      return {
        locked: true,
        message: 'This file requires authentication',
      };
    }

    return {
      locked: false,
      content: 'File content would be here',
      filePath,
    };
  }

  unlockFile(unlockData: { filePath: string; password: string }) {
    const { filePath, password } = unlockData;

    // 비밀번호 확인
    const validPasswords = ['midnight', '24/7'];
    
    if (validPasswords.includes(password.toLowerCase())) {
      this.lockedFiles.delete(filePath);
      return {
        success: true,
        message: 'File unlocked successfully',
        warning: 'You have accessed classified information. This action has been logged.',
      };
    }

    return {
      success: false,
      message: 'Invalid password',
    };
  }
}
