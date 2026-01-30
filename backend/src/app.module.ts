import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GameModule } from './game/game.module';
import { FilesModule } from './files/files.module';
import { MessagesModule } from './messages/messages.module';

@Module({
  imports: [GameModule, FilesModule, MessagesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
