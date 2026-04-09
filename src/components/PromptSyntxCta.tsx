'use client';

import { useState } from 'react';
import { SyntxModal } from '@/components/SyntxModal';

export interface PromptSyntxCtaProps {
  promptText?: string;
}

export function PromptSyntxCta({ promptText }: PromptSyntxCtaProps) {
  const [showSyntxModal, setShowSyntxModal] = useState(false);

  return (
    <>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setShowSyntxModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full
             bg-gradient-to-r from-[#b87333]/20 to-primary/20
             border border-[#b87333]/40 hover:border-[#b87333]/70
             text-[#b87333] hover:text-[#b87333]/90
             text-xs font-bold transition-all hover:scale-105"
        >
          <span>✨</span>
          <span>СОЗДАТЬ СВОЮ</span>
        </button>
      </div>
      <SyntxModal
        isOpen={showSyntxModal}
        onClose={() => setShowSyntxModal(false)}
        promptText={promptText}
      />
    </>
  );
}
