import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module.js';
import { ContractsModule } from './contracts/contracts.module.js';
import { DocumentsModule } from './documents/documents.module.js';
import { LeadsModule } from './leads/leads.module.js';
import { RagModule } from './rag/rag.module.js';
import { ScoringModule } from './scoring/scoring.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    AuthModule,
    UsersModule,
    LeadsModule,
    ScoringModule,
    DocumentsModule,
    RagModule,
    ContractsModule,
  ],
})
export class AppModule {}
