import { Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { FastifyRequest } from 'fastify';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { DocumentsService } from './documents.service.js';

@UseGuards(JwtAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  async upload(@Req() req: FastifyRequest) {
    if (!req.isMultipart()) {
      return { error: 'Expected multipart/form-data' };
    }

    let fileBuffer: Buffer | undefined;
    let filename = 'document';
    let mimetype = 'application/octet-stream';

    for await (const part of req.parts()) {
      if (part.type === 'file') {
        fileBuffer = await part.toBuffer();
        filename = part.filename;
        mimetype = part.mimetype;
        break;
      }
    }

    if (!fileBuffer) {
      return { error: 'No file provided' };
    }

    return this.documentsService.upload(fileBuffer, filename, mimetype);
  }

  @Get()
  findAll() {
    return this.documentsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.documentsService.findOne(+id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.documentsService.remove(+id);
  }
}
