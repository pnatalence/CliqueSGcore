import React, { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import type {
  ContextualHelpEntry,
  CoreSettings,
  DeploymentProfile,
  HowToGuide,
} from '../../packages/types/index';
import { validateSettingsInput } from '../../packages/validation/index';
import { INITIAL_CORE_SETTINGS } from '../../core/index';
import {
  AlertBanner,
  Card,
  Checkbox,
  ConfirmDialog,
  Input,
  PageHeader,
  Select,
} from '@clique/design-system';

interface SettingsPageProps {
  settings: CoreSettings;
  help: ContextualHelpEntry;
  helpGuides?: HowToGuide[];
  completedGuideSteps?: Record<string, string[]>;
  onOpenHowToCenter?: (guideId?: string) => void;
  onUpdateSettings: (next: CoreSettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  help,
  helpGuides,
  completedGuideSteps,
  onOpenHowToCenter,
  onUpdateSettings,
}) => {
  const [form, setForm] = useState<CoreSettings>(settings);
  const [errors, setErrors] = useState<Partial<Record<keyof CoreSettings, string>>>({});
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleValidateAndConfirm = () => {
    const result = validateSettingsInput({
      platformDisplayName: form.platformDisplayName,
      timezone: form.timezone,
      auditRetentionDays: Number(form.auditRetentionDays),
      sessionTimeoutMinutes: Number(form.sessionTimeoutMinutes),
    });
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setConfirmSaveOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        moduleKey="settings"
        title="Configurações do Core"
        description="Parâmetros globais da instância Clique SG preparados para operação em Cloud, Offline LAN ou Offline Individual."
        metadata={[
          `Idioma: ${form.defaultLocale}`,
          `Retenção: ${form.auditRetentionDays} dias`,
        ]}
        help={help}
        helpGuides={helpGuides}
        completedGuideSteps={completedGuideSteps}
        onOpenHowToCenter={onOpenHowToCenter}
        actions={[
          {
            id: 'save-settings',
            label: 'Guardar configurações',
            icon: <Save className="w-4 h-4" />,
            onClick: handleValidateAndConfirm,
          },
          {
            id: 'reset-settings',
            label: 'Repor valores padrão',
            icon: <RotateCcw className="w-4 h-4" />,
            onClick: () => setConfirmResetOpen(true),
          },
        ]}
        optionsMenuItems={[
          {
            id: 'mode-cloud',
            label: 'Definir alvo: Cloud Central',
            active: form.targetDeploymentMode === 'cloud',
            onSelect: () => setForm((p) => ({ ...p, targetDeploymentMode: 'cloud' })),
          },
          {
            id: 'mode-lan',
            label: 'Definir alvo: Offline LAN',
            active: form.targetDeploymentMode === 'offline_lan',
            onSelect: () =>
              setForm((p) => ({ ...p, targetDeploymentMode: 'offline_lan' })),
          },
          {
            id: 'mode-ind',
            label: 'Definir alvo: Offline Individual',
            active: form.targetDeploymentMode === 'offline_individual',
            onSelect: () =>
              setForm((p) => ({ ...p, targetDeploymentMode: 'offline_individual' })),
          },
        ]}
      />

      <AlertBanner
        tone="info"
        title="Configuração em memória durante a fase de fundação"
        description="As definições guardadas atualizam o comportamento da sessão atual e ficam registadas na auditoria demonstrativa."
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleValidateAndConfirm();
        }}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <Card variant="outlined" padding="md" className="space-y-4">
          <h2 className="text-base font-semibold text-[#1F1F1F]">
            Identidade e Implantação
          </h2>

          <Input
            label="Nome da instância"
            required
            value={form.platformDisplayName}
            error={errors.platformDisplayName}
            fieldExplanation="Título institucional da instalação Clique SG apresentado em documentos e cabeçalhos."
            onChange={(e) =>
              setForm((prev) => ({ ...prev, platformDisplayName: e.target.value }))
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Idioma principal"
              value={form.defaultLocale}
              fieldExplanation="Idioma base do Core e do Clique Design System."
              options={[
                { value: 'pt-PT', label: 'Português (Portugal)' },
                { value: 'pt-BR', label: 'Português (Brasil)' },
                { value: 'en-US', label: 'English (US)' },
              ]}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  defaultLocale: e.target.value as CoreSettings['defaultLocale'],
                }))
              }
            />

            <Input
              label="Fuso horário IANA"
              required
              value={form.timezone}
              error={errors.timezone}
              fieldExplanation="Usado para normalizar datas de auditoria e agendamentos entre organizações."
              onChange={(e) => setForm((prev) => ({ ...prev, timezone: e.target.value }))}
            />
          </div>

          <Select
            label="Perfil de implantação alvo"
            value={form.targetDeploymentMode}
            fieldExplanation="A arquitetura do Core mantém compatibilidade entre nuvem, rede local sem internet e estação individual."
            options={[
              { value: 'cloud', label: 'Cloud Central (Multi-organização)' },
              { value: 'offline_lan', label: 'Offline LAN (Servidor local)' },
              { value: 'offline_individual', label: 'Offline Individual (Posto único)' },
            ]}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                targetDeploymentMode: e.target.value as DeploymentProfile,
              }))
            }
          />
        </Card>

        <Card variant="outlined" padding="md" className="space-y-4">
          <h2 className="text-base font-semibold text-[#1F1F1F]">
            Governança, Auditoria e Preparação IA
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Retenção de auditoria (dias)"
              type="number"
              required
              min={30}
              max={3650}
              value={form.auditRetentionDays}
              error={errors.auditRetentionDays}
              fieldExplanation="Número mínimo de dias previsto para conservação de logs de auditoria (30 a 3650 dias)."
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  auditRetentionDays: Number(e.target.value),
                }))
              }
            />

            <Input
              label="Expiração de sessão (min)"
              type="number"
              required
              min={5}
              max={480}
              value={form.sessionTimeoutMinutes}
              error={errors.sessionTimeoutMinutes}
              fieldExplanation="Tempo de inatividade previsto antes de exigir nova validação quando a autenticação estiver ativa."
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  sessionTimeoutMinutes: Number(e.target.value),
                }))
              }
            />
          </div>

          <div className="pt-2 space-y-2 border-t border-[#EEF2F7]">
            <Checkbox
              label="Isolamento estrito de base de dados para módulos"
              description="Proíbe qualquer módulo externo de aceder diretamente ao PostgreSQL do Core, exigindo comunicação via API Gateway."
              checked={form.strictModuleApiIsolation}
              onChange={(checked) =>
                setForm((prev) => ({ ...prev, strictModuleApiIsolation: checked }))
              }
            />

            <Checkbox
              label="Arquitetura preparada para Assistente IA"
              description="Mantém ganchos de ajuda contextual preparados para futura integração de IA (sem chamadas ativas nesta etapa)."
              checked={form.aiAssistantReady}
              onChange={(checked) =>
                setForm((prev) => ({ ...prev, aiAssistantReady: checked }))
              }
            />
          </div>
        </Card>
      </form>

      <ConfirmDialog
        open={confirmSaveOpen}
        onClose={() => setConfirmSaveOpen(false)}
        onConfirm={() =>
          onUpdateSettings({
            ...form,
            platformDisplayName: form.platformDisplayName.trim(),
            timezone: form.timezone.trim(),
          })
        }
        title="Confirmar gravação das configurações?"
        description="As alterações serão aplicadas ao estado ativo da sessão e registadas na auditoria."
        confirmLabel="Confirmar e guardar"
      />

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          setForm(INITIAL_CORE_SETTINGS);
          setErrors({});
          onUpdateSettings(INITIAL_CORE_SETTINGS);
        }}
        title="Repor valores padrão?"
        description="Todos os parâmetros desta página regressarão aos valores iniciais de fundação."
        tone="danger"
        confirmLabel="Repor padrão"
      />
    </div>
  );
};
