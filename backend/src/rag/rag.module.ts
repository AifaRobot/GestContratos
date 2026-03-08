import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { RagController } from './rag.controller.js';
import { RagService } from './rag.service.js';

@Module({
  controllers: [RagController],
  providers: [RagService, PrismaService],
})
export class RagModule {}
