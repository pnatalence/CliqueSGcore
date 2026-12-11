import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import type {
  ContextualHelpEntry,
  HowToDifficulty,
  HowToGuide,
} from '../../../packages/types/index';
import { Dialog } from './Dialog';
import { Button } from './Button';
import { MetadataLine } from './Badge';

export interface HelpButtonProps {
  help: ContextualHelpEntry;
  variant?: 'icon' | 'tonal';
  label?: string;
  guides?: HowToGuide[];
  completedGuideSteps?: Record<string, string[]>;
  onOpenHowToCenter?: (guideId?: string) => void;
}

const DIFFICULTY_LABELS: Record<HowToDifficulty, string> = {
  basico: 'Básico',
  intermedio: 'Intermédio',
  tecnico: 'Técnico',
};

export const HelpButton: React.FC<HelpButtonProps> = ({
  help,
  variant = 'tonal',
  label = 'Ajuda',
  guides = [],
  completedGuideSteps = {},
  onOpenHowToCenter,
}) => {
  const [open, setOpen] = useState(false);

  const handleOpenGuide = (guideId?: string) => {
    setOpen(false);
    onOpenHowToCenter?.(guideId);
  };

  return (
    <>
      {variant === 'icon' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Abrir ${help.title}`}
          title={help.title}
          className="w-10 h-10 rounded-full inline-flex items-center justify-center text-[#444746] hover:bg-[#E8F0FE] hover:text-[#0B57D0] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0] cursor-pointer shrink-0"
        >
          <HelpCircle className="w-5 h-5" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Abrir ${help.title}`}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-[#EDF2FA] hover:bg-[#D3E3FD] text-[#041E49] text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0] cursor-pointer"
        >
          <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </button>
      )}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title={help.title}
        subtitle={help.summary}
        size="lg"
        footer={
          <>
            <Button variant="text" onClick={() => setOpen(false)}>
              Fechar
            </Button>
            {onOpenHowToCenter && help.routeId !== 'how-to' && (
              <Button
                variant="filled"
                leadingIcon={<BookOpen className="w-4 h-4" />}
                onClick={() => handleOpenGuide()}
              >
                Abrir Central Como Fazer
              </Button>
            )}
          </>
        }
      >
        <div className="space-y-5">
          <div>
            <h3 className="text-xs font-semibold text-[#444746] mb-1.5">
              Objetivo nesta etapa
            </h3>
            <p className="text-sm text-[#1F1F1F] leading-relaxed">{help.purpose}</p>
          </div>

          {help.quickTips && help.quickTips.length > 0 && (
            <div className="rounded-2xl bg-[#F3F6FC] border border-[#DDE3EA] px-4 py-3.5 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#041E49]">
                <Lightbulb className="w-4 h-4 text-[#0B57D0] shrink-0" aria-hidden="true" />
                <span>Dicas práticas deste ecrã</span>
              </div>
              <ul className="space-y-1.5 text-xs text-[#1F1F1F] leading-relaxed list-disc pl-5">
                {help.quickTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold text-[#444746]">
              Controlos e campos principais
            </h3>
            <div className="divide-y divide-[#EEF2F7] rounded-2xl border border-[#DDE3EA] bg-[#F8FAFD]">
              {help.keyControls.map((ctrl) => (
                <div key={ctrl.label} className="px-4 py-3">
                  <div className="text-sm font-medium text-[#041E49]">{ctrl.label}</div>
                  <p className="text-xs text-[#444746] mt-0.5 leading-relaxed">
                    {ctrl.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {guides.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-[#444746]">
                  Guias Como Fazer recomendados ({guides.length})
                </h3>
                {onOpenHowToCenter && (
                  <button
                    type="button"
                    onClick={() => handleOpenGuide()}
                    className="text-xs font-medium text-[#0B57D0] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    Ver todos os guias
                  </button>
                )}
              </div>

              <div className="space-y-2">
                {guides.map((guide) => {
                  const completedIds = completedGuideSteps[guide.id] ?? [];
                  const validSet = new Set(guide.steps.map((s) => s.id));
                  const doneCount = new Set(completedIds.filter((id) => validSet.has(id))).size;
                  const totalCount = guide.steps.length;
                  const isFinished = totalCount > 0 && doneCount === totalCount;

                  return (
                    <button
                      key={guide.id}
                      type="button"
                      onClick={() => handleOpenGuide(guide.id)}
                      className="w-full text-left rounded-2xl border border-[#DDE3EA] bg-white hover:bg-[#F3F6FC] hover:border-[#B8D0FA] px-4 py-3 transition-colors duration-150 flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B57D0]"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          {isFinished && (
                            <CheckCircle2
                              className="w-4 h-4 text-[#137333] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span className="text-sm font-semibold text-[#1F1F1F] truncate">
                            {guide.title}
                          </span>
                        </div>
                        <MetadataLine
                          items={[
                            DIFFICULTY_LABELS[guide.difficulty],
                            `${guide.estimatedMinutes} min`,
                            `${doneCount}/${totalCount} passos`,
                          ]}
                        />
                      </div>
                      <ArrowRight
                        className="w-4 h-4 text-[#0B57D0] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-[#E8F0FE] border border-[#C2D7FA] px-4 py-3.5 flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-[#0B57D0] mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-xs font-semibold text-[#041E49]">
                Arquitetura preparada para Assistente IA
              </div>
              <p className="text-xs text-[#041E49]/85 mt-0.5 leading-relaxed">
                {help.aiReadinessNote}
              </p>
            </div>
          </div>
        </div>
      </Dialog>
    </>
  );
};
