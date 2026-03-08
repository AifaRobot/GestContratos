import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { plainToInstance } from 'class-transformer';
import type { FastifyRequest } from 'fastify';
import { uploadRawBuffer } from '../common/cloudinary.js';
import { ContractStatus } from '../generated/prisma/enums.js';
import { PrismaService } from '../prisma.service.js';
import { CreateContractDto } from './dto/create-contract.dto.js';
import { CreateTemplateDto } from './dto/create-template.dto.js';
import { ResponseContractDto, ResponseTemplateDto } from './dto/response-contract.dto.js';
import { UpdateTemplateDto } from './dto/update-template.dto.js';

// Replace {{placeholder}} tokens with values from a data map
function fillTemplate(template: string, data: Record<string, string>): string {
  return template.replace(/\{\{(\w+(?:\.\w+)*)\}\}/g, (_, key) => data[key] ?? `{{${key}}}`);
}

@Injectable({ scope: Scope.REQUEST })
export class ContractsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REQUEST) private readonly req: FastifyRequest,
  ) {}

  private get userId(): number {
    const user: any = (this.req as any).user;
    return Number(user?.sub ?? user?.id ?? user?.userId);
  }

  // ── Contracts ──────────────────────────────────────────────────────────────

  async create(dto: CreateContractDto) {
    const contract = await this.prisma.contract.create({
      data: {
        leadId: dto.leadId,
        templateId: dto.templateId,
        generatedContent: dto.generatedContent,
        createdByUserId: this.userId,
      },
    });
    return plainToInstance(ResponseContractDto, contract, { excludeExtraneousValues: true });
  }

  async findAll(leadId?: number) {
    const contracts = await this.prisma.contract.findMany({
      where: leadId ? { leadId } : {},
      orderBy: { createdAt: 'desc' },
    });
    return plainToInstance(ResponseContractDto, contracts, { excludeExtraneousValues: true });
  }

  async findOne(id: number) {
    const contract = await this.prisma.contract.findUnique({ where: { id } });
    if (!contract) throw new NotFoundException('Contract not found');
    return plainToInstance(ResponseContractDto, contract, { excludeExtraneousValues: true });
  }

  async generateFromLead(leadId: number, templateId?: number) {
    const lead = await this.prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) throw new NotFoundException('Lead not found');

    let templateContent = this.defaultTemplate();

    if (templateId) {
      const tpl = await this.prisma.contractTemplate.findUnique({ where: { id: templateId } });
      if (!tpl) throw new NotFoundException('Template not found');
      templateContent = tpl.content;
    }

    const now = new Date();
    const data: Record<string, string> = {
      'lead.fullName': lead.fullName,
      'lead.company': lead.company ?? '',
      'lead.email': lead.email ?? '',
      'lead.phone': lead.phone ?? '',
      'lead.stage': lead.stage,
      fecha: now.toLocaleDateString('es-ES'),
      year: String(now.getFullYear()),
    };

    const filledContent = fillTemplate(templateContent, data);

    // Generate PDF in memory
    const pdfBuffer = await this.buildPdf(filledContent, lead.fullName);

    // Upload PDF to Cloudinary
    const filename = `contract-lead-${leadId}-${Date.now()}.pdf`;
    const { url } = await uploadRawBuffer(pdfBuffer, filename, 'contracts');

    const contract = await this.prisma.contract.create({
      data: {
        leadId,
        templateId: templateId ?? null,
        pdfUrl: url,
        status: ContractStatus.GENERATED,
        generatedContent: filledContent,
        createdByUserId: this.userId,
      },
    });

    return plainToInstance(ResponseContractDto, contract, { excludeExtraneousValues: true });
  }

  async getPdfBuffer(contractId: number): Promise<Buffer> {
    const contract = await this.prisma.contract.findUnique({ where: { id: contractId } });
    if (!contract) throw new NotFoundException('Contract not found');
    if (!contract.generatedContent) throw new NotFoundException('No content to render as PDF');
    return this.buildPdf(contract.generatedContent, `Contract #${contractId}`);
  }

  // ── Templates ──────────────────────────────────────────────────────────────

  async createTemplate(dto: CreateTemplateDto) {
    const tpl = await this.prisma.contractTemplate.create({
      data: { ...dto, createdByUserId: this.userId },
    });
    return plainToInstance(ResponseTemplateDto, tpl, { excludeExtraneousValues: true });
  }

  async findAllTemplates() {
    const templates = await this.prisma.contractTemplate.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    return plainToInstance(ResponseTemplateDto, templates, { excludeExtraneousValues: true });
  }

  async updateTemplate(id: number, dto: UpdateTemplateDto) {
    const tpl = await this.prisma.contractTemplate.update({ where: { id }, data: dto });
    return plainToInstance(ResponseTemplateDto, tpl, { excludeExtraneousValues: true });
  }

  // ── PDF generation ─────────────────────────────────────────────────────────

  private async buildPdf(content: string, title: string): Promise<Buffer> {
    const PDFDocument = (await import('pdfkit')).default;
    const doc = new PDFDocument({ margin: 60 });
    const chunks: Buffer[] = [];

    await new Promise<void>((resolve, reject) => {
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', resolve);
      doc.on('error', reject);

      doc.fontSize(18).font('Helvetica-Bold').text(title, { align: 'center' });
      doc.moveDown(1.5);
      doc.fontSize(11).font('Helvetica').text(content, { align: 'left', lineGap: 4 });
      doc.end();
    });

    return Buffer.concat(chunks);
  }

  private defaultTemplate(): string {
    return `CONTRATO DE SERVICIOS POS

Fecha: {{fecha}}

PARTES:
- Cliente: {{lead.fullName}}
- Empresa: {{lead.company}}
- Email: {{lead.email}}
- Teléfono: {{lead.phone}}

OBJETO DEL CONTRATO:
El presente contrato regula la prestación de servicios de punto de venta (POS) acordados entre las partes.

CONDICIONES:
1. El proveedor se compromete a instalar y configurar el sistema POS en las instalaciones del cliente.
2. Se incluye soporte técnico durante el primer año de servicio.
3. El cliente se compromete al pago según las condiciones acordadas en la propuesta comercial.

VIGENCIA:
Este contrato entrará en vigor en la fecha de firma y tendrá una duración de 12 meses, renovable automáticamente.

FIRMAS:

Cliente: _____________________     Proveedor: _____________________
${`{{lead.fullName}}`}                         Nombre del Representante
`;
  }
}
