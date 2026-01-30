import { Controller, Get, Param, Post, Body } from '@nestjs/common';
import { FilesService } from './files.service';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get('list/:path')
  listFiles(@Param('path') path: string) {
    const decodedPath = decodeURIComponent(path);
    return this.filesService.listFiles(decodedPath);
  }

  @Get('content/:filePath')
  getFileContent(@Param('filePath') filePath: string) {
    const decodedPath = decodeURIComponent(filePath);
    return this.filesService.getFileContent(decodedPath);
  }

  @Post('unlock')
  unlockFile(@Body() unlockData: { filePath: string; password: string }) {
    return this.filesService.unlockFile(unlockData);
  }
}
