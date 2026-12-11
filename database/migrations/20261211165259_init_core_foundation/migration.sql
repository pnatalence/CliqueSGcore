-- CreateEnum
CREATE TYPE "DeploymentProfile" AS ENUM ('CLOUD', 'OFFLINE_LAN', 'OFFLINE_INDIVIDUAL');

-- CreateEnum
CREATE TYPE "OrganizationStatus" AS ENUM ('ATIVA', 'EM_PREPARACAO', 'SUSPENSA');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('platform_admin', 'org_admin', 'secretaria', 'formador');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ATIVO', 'INATIVO', 'PENDENTE');

-- CreateEnum
CREATE TYPE "ModuleCategory" AS ENUM ('OFICIAIS', 'EXTERNOS', 'TRANSVERSAIS', 'ESPECIALIZADOS');

-- CreateEnum
CREATE TYPE "ModuleInstallStatus" AS ENUM ('INSTALADO', 'DESATIVADO', 'ATUALIZACAO_DISPONIVEL');

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "taxId" TEXT NOT NULL,
    "sector" TEXT NOT NULL,
    "deploymentProfile" "DeploymentProfile" NOT NULL DEFAULT 'CLOUD',
    "contactEmail" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'AOA',
    "status" "OrganizationStatus" NOT NULL DEFAULT 'ATIVA',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CoreUser" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "mfaEnabled" BOOLEAN NOT NULL DEFAULT false,
    "mfaSecret" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'formador',
    "status" "UserStatus" NOT NULL DEFAULT 'ATIVO',
    "department" TEXT,
    "organizationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CoreUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "userAgent" TEXT,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModuleRegistry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "vendor" TEXT NOT NULL,
    "latestVersion" TEXT NOT NULL,
    "category" "ModuleCategory" NOT NULL,
    "minCoreVersion" TEXT NOT NULL,
    "databaseAccessPolicy" TEXT NOT NULL DEFAULT 'api_gateway_only',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ModuleRegistry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModuleInstallation" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "moduleId" TEXT NOT NULL,
    "installedVersion" TEXT NOT NULL,
    "status" "ModuleInstallStatus" NOT NULL DEFAULT 'INSTALADO',
    "settingsJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ModuleInstallation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actor" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "organizationId" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Organization_slug_key" ON "Organization"("slug");

-- CreateIndex
CREATE INDEX "CoreUser_organizationId_idx" ON "CoreUser"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "CoreUser_organizationId_email_key" ON "CoreUser"("organizationId", "email");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "Session_tokenHash_idx" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- CreateIndex
CREATE INDEX "ModuleInstallation_organizationId_idx" ON "ModuleInstallation"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "ModuleInstallation_organizationId_moduleId_key" ON "ModuleInstallation"("organizationId", "moduleId");

-- CreateIndex
CREATE INDEX "AuditLog_organizationId_idx" ON "AuditLog"("organizationId");

-- CreateIndex
CREATE INDEX "AuditLog_organizationId_createdAt_idx" ON "AuditLog"("organizationId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_entity_entityId_idx" ON "AuditLog"("entity", "entityId");

-- AddForeignKey
ALTER TABLE "CoreUser" ADD CONSTRAINT "CoreUser_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "CoreUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModuleInstallation" ADD CONSTRAINT "ModuleInstallation_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModuleInstallation" ADD CONSTRAINT "ModuleInstallation_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "ModuleRegistry"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ==============================================================================
-- ROW-LEVEL SECURITY (RLS) — Isolamento Multi-Tenant por Organização
-- Políticas ativadas para CoreUser, ModuleInstallation e AuditLog
-- ==============================================================================

-- 1. Ativar RLS e FORÇAR RLS mesmo para o proprietário da tabela
ALTER TABLE "CoreUser" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "CoreUser" FORCE ROW LEVEL SECURITY;

ALTER TABLE "ModuleInstallation" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ModuleInstallation" FORCE ROW LEVEL SECURITY;

ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AuditLog" FORCE ROW LEVEL SECURITY;

-- 2. Política de isolamento para CoreUser:
-- Apenas permite acesso/mutação a linhas pertencentes à organização ativa definida em app.current_org
-- ou quando app.bypass_rls = 'on' para operações administrativas/seed.
CREATE POLICY "coreuser_tenant_isolation" ON "CoreUser"
    FOR ALL
    USING (
        "organizationId" = NULLIF(current_setting('app.current_org', true), '')
        OR current_setting('app.bypass_rls', true) = 'on'
    )
    WITH CHECK (
        "organizationId" = NULLIF(current_setting('app.current_org', true), '')
        OR current_setting('app.bypass_rls', true) = 'on'
    );

-- 3. Política de isolamento para ModuleInstallation:
CREATE POLICY "module_installation_tenant_isolation" ON "ModuleInstallation"
    FOR ALL
    USING (
        "organizationId" = NULLIF(current_setting('app.current_org', true), '')
        OR current_setting('app.bypass_rls', true) = 'on'
    )
    WITH CHECK (
        "organizationId" = NULLIF(current_setting('app.current_org', true), '')
        OR current_setting('app.bypass_rls', true) = 'on'
    );

-- 4. Política de isolamento para AuditLog:
CREATE POLICY "audit_log_tenant_isolation" ON "AuditLog"
    FOR ALL
    USING (
        "organizationId" = NULLIF(current_setting('app.current_org', true), '')
        OR current_setting('app.bypass_rls', true) = 'on'
    )
    WITH CHECK (
        "organizationId" = NULLIF(current_setting('app.current_org', true), '')
        OR current_setting('app.bypass_rls', true) = 'on'
    );

