import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { plainToInstance } from 'class-transformer';
import type { FastifyRequest } from 'fastify';
import { uploadRawBuffer } from '../common/cloudinary.js';
import { DocStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma.service.js';
import { ResponseDocumentDto } from './dto/response-document.dto.js';

// Chunk text into segments of ~maxChars characters with overlap
function chunkText(text: string, maxChars = 1500, overlap = 150): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + maxChars, text.length);
    chunks.push(text.slice(start, end).trim());
    start += maxChars - overlap;
  }
  return chunks.filter((c) => c.length > 20);
}

@Injectable({ scope: Scope.REQUEST })
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REQUEST) private readonly req: FastifyRequest,
  ) {}

  private get userId(): number {
    const user: any = (this.req as any).user;
    return Number(user?.sub ?? user?.id ?? user?.userId);
  }

  async upload(fileBuffer: Buffer, filename: string, mimetype: string): Promise<ResponseDocumentDto> {
    // Upload raw file to Cloudinary
    const { url } = await uploadRawBuffer(fileBuffer, filename, 'knowledge-base');

    const doc = await this.prisma.document.create({
      data: {
        name: filename.replace(/\.[^.]+$/, ''),
        originalName: filename,
        mimeType: mimetype,
        size: fileBuffer.length,
        storageUrl: url,
        status: DocStatus.PROCESSING,
        uploadedByUserId: this.userId,
      },
    });

    // Process async (fire & forget — returns immediately)
    this.processDocument(doc.id, fileBuffer, mimetype).catch(async (err) => {
      console.error(`Document processing error [${doc.id}]:`, err);
      await this.prisma.document.update({
        where: { id: doc.id },
        data: { status: DocStatus.ERROR },
      });
    });

    return plainToInstance(ResponseDocumentDto, doc, { excludeExtraneousValues: true });
  }

  private async processDocument(docId: number, buffer: Buffer, mimetype: string) {
    let text = '';

    if (mimetype === 'application/pdf') {
      const pdfParse = (await import('pdf-parse')).default;
      const parsed = await pdfParse(buffer);
      text = parsed.text;
    } else if (
      mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimetype === 'application/msword'
    ) {
      const mammoth = (await import('mammoth')).default;
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else if (mimetype === 'text/plain') {
      text = buffer.toString('utf-8');
    } else {
      // Unsupported type — mark ready with empty chunks
      await this.prisma.document.update({ where: { id: docId }, data: { status: DocStatus.READY } });
      return;
    }

    const chunks = chunkText(text);

    await this.prisma.$transaction([
      this.prisma.documentChunk.deleteMany({ where: { documentId: docId } }),
      this.prisma.documentChunk.createMany({
        data: chunks.map((content, chunkIndex) => ({ documentId: docId, content, chunkIndex })),
      }),
      this.prisma.document.update({ where: { id: docId }, data: { status: DocStatus.READY } }),
    ]);
  }

  async findAll() {
    const docs = await this.prisma.document.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return plainToInstance(ResponseDocumentDto, docs, { excludeExtraneousValues: true });
  }

  async findOne(id: number) {
    const doc = await this.prisma.document.findUnique({ where: { id } });
    if (!doc) throw new NotFoundException('Document not found');
    return plainToInstance(ResponseDocumentDto, doc, { excludeExtraneousValues: true });
  }

  async remove(id: number) {
    const doc = await this.prisma.document.findUnique({ where: { id }, select: { id: true } });
    if (!doc) throw new NotFoundException('Document not found');
    // DocumentChunks cascade delete via onDelete: Cascade in schema
    await this.prisma.document.delete({ where: { id } });
    return { deleted: true };
  }

  // Used by RAG service: return top-N most relevant chunks using keyword search
  async searchChunks(query: string, topN = 5): Promise<string[]> {
    const words = query
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2)
      .slice(0, 8);

    if (words.length === 0) return [];

    // Simple keyword search: find chunks containing any of the query words
    const chunks = await this.prisma.documentChunk.findMany({
      where: {
        document: { status: DocStatus.READY },
        OR: words.map((word) => ({ content: { contains: word, mode: 'insensitive' as const } })),
      },
      take: topN * 3,
      orderBy: { createdAt: 'desc' },
    });

    // Score by word frequency and return top N
    const scored = chunks.map((chunk) => {
      const lower = chunk.content.toLowerCase();
      const hits = words.reduce((acc, w) => acc + (lower.split(w).length - 1), 0);
      return { content: chunk.content, hits };
    });

    return scored
      .sort((a, b) => b.hits - a.hits)
      .slice(0, topN)
      .map((c) => c.content);
  }
}
