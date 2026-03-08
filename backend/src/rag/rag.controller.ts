import { Body, Controller, Post } from '@nestjs/common';
import { RagMessageDto } from './dto/rag-message.dto.js';
import { RagService } from './rag.service.js';

@Controller('rag')
export class RagController {
  constructor(private readonly ragService: RagService) {}

  @Post('chat')
  chat(@Body() dto: RagMessageDto) {
    return this.ragService.chat(dto);
  }
}
