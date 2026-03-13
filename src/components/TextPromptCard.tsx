'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import type { TextPrompt } from '@/types';
import { Copy, Heart, Sparkles, MessageSquare } from 'lucide-react';
import { getCategoryBySlug } from '@/lib/categories';
import { getSessionToken } from '@/lib/session';
import { getToken } from '@/lib/auth';
import { toast } from 'sonner';

interface TextPromptCardProps {
  prompt: TextPrompt;
}

export function TextPromptCard({ prompt }: TextPromptCardProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [likes, setLikes] = useState(prompt.likes);
  const [liked, setLiked] = useState(false);
  const [varValues, setVarValues] = useState<Record<string, string>>({});

  const category = getCategoryBySlug(prompt.category);

  // Extract variables locally in case prompt.variables is empty
  const variables = Array.from(new Set([
    ...(prompt.variables || []),
    ...(prompt.promptText.match(/\{([^}]+)\}/g) || []).map(m => m.slice(1, -1))
  ]));

  const processedText = prompt.promptText.replace(/\{([^}]+)\}/g, (match, v) => {
    return varValues[v] || match;
  });

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();

    const hasUnfilled = variables.some(v => !varValues[v]);
    if (hasUnfilled) {
      toast.warning('Есть незаполненные переменные!', {
        description: 'Промпт скопирован, но не забудьте заполнить данные.'
      });
    }

    try {
      await navigator.clipboard.writeText(processedText);
      setCopied(true);
      toast.success('Скопировано!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Не удалось скопировать.');
    }

    // Increment API copy count
    try {
      fetch(`/api/prompts/${prompt.id}/copy-count`, { method: 'POST' });
    } catch (err) { }
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (liked) return;
    setLiked(true);
    setLikes((prev) => prev + 1);
    try {
      const token = getToken();
      await fetch(`/api/prompts/${prompt.id}/like`, {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          'X-Session-Token': getSessionToken(),
        },
      });
    } catch (error) {
      console.error('Failed to like prompt:', error);
      setLiked(false);
      setLikes((prev) => Math.max(prev - 1, 0));
    }
  };

  // Highlight variables in prompt text (safe React rendering, no dangerouslySetInnerHTML)
  const highlightVariables = (text: string): React.ReactNode[] => {
    return text.split(/(\{[^}]+\})/).map((part, i) =>
      /^\{[^}]+\}$/.test(part)
        ? <span key={i} className="text-primary font-bold">{part}</span>
        : part
    );
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        onClick={() => setExpanded(true)}
        className="group relative p-5 rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#2d0a52]/50 border border-primary/30 hover:border-primary/60 cursor-pointer transition-all duration-300 hover:shadow-lg hover:shadow-primary/20"
      >
        {/* Category badge */}
        {category && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#b87333]/20 text-[#b87333] text-sm mb-3">
            <span>{category.emoji}</span>
            <span>{category.title}</span>
          </div>
        )}

        {/* Title */}
        <h3 className="text-lg font-bold text-[#f3e8ff] mb-2 group-hover:text-primary transition-colors">
          {prompt.title}
        </h3>

        {/* Preview of prompt */}
        <p className="text-sm text-[#f3e8ff]/70 line-clamp-2 mb-4">
          {prompt.promptText.substring(0, 100)}...
        </p>

        {/* Bottom bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-sm text-[#f3e8ff]/50">
            <button onClick={handleLike} className="flex items-center gap-1 hover:text-primary transition-colors">
              <Heart size={14} fill={liked ? 'currentColor' : 'none'} />
              {likes}
            </button>
            <span className="flex items-center gap-1">
              <Copy size={14} />
              {prompt.copies}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs text-[#f3e8ff]/50">
            <MessageSquare size={12} />
            <span>{prompt.targetModels.join(', ')}</span>
          </div>
        </div>

        {/* Trending badge */}
        {prompt.isTrending && (
          <div className="absolute -top-2 -right-2 px-2 py-1 rounded-full bg-red-500 text-white text-xs font-bold">
            HOT
          </div>
        )}
      </motion.div>

      {/* Expanded Modal */}
      {expanded && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setExpanded(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-gradient-to-br from-[#1a0533] to-[#0d0118] border-2 border-primary/50 p-6"
          >
            {/* Category */}
            {category && (
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#b87333]/20 text-[#b87333] mb-4">
                <span className="text-xl">{category.emoji}</span>
                <span className="font-bold">{category.title}</span>
              </div>
            )}

            {/* Title */}
            <h2 className="text-2xl font-cinzel font-bold text-[#f3e8ff] mb-4">
              {prompt.title}
            </h2>

            {/* Prompt label */}
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={18} className="text-primary" />
              <span className="font-bold text-[#f3e8ff]">Промпт:</span>
            </div>

            {/* Prompt text with highlighted variables */}
            <div className="relative mb-6">
              <pre
                className="p-4 rounded-xl bg-[#0d0118] border-l-4 border-primary text-[#f3e8ff]/90 font-mono text-sm leading-relaxed whitespace-pre-wrap"
              >
                {highlightVariables(processedText)}
              </pre>
            </div>

            {/* Variable Inputs */}
            {variables.length > 0 && (
              <div className="mb-6 p-4 rounded-xl bg-[#b87333]/10 border border-[#b87333]/30">
                <p className="text-sm text-[#b87333] mb-3 font-bold">Заполни переменные перед копированием:</p>
                <div className="space-y-3">
                  {variables.map((v) => (
                    <div key={v} className="flex flex-col gap-1">
                      <label className="text-xs text-[#b87333]/80 font-mono uppercase">{v}</label>
                      <input
                        type="text"
                        placeholder={`{${v}}`}
                        value={varValues[v] || ''}
                        onChange={(e) => setVarValues(prev => ({ ...prev, [v]: e.target.value }))}
                        className="w-full bg-[#0d0118] border border-[#b87333]/40 rounded-lg px-3 py-2 text-sm text-[#f3e8ff] focus:border-[#b87333] outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleCopy}
                className={`flex-1 py-3 px-6 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 ${copied
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : 'bg-primary hover:bg-primary/90 text-white'
                  }`}
              >
                <Copy size={16} />
                <span>{copied ? 'Скопировано!' : 'Скопировать промпт'}</span>
              </button>

              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  try {
                    const token = getToken();
                    await fetch('/api/grimoire', {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                        'X-Session-Token': getSessionToken(),
                      },
                      body: JSON.stringify({ prompt_id: prompt.id }),
                    });
                    toast.success('Сохранено в Гримуар!');
                  } catch { toast.error('Ошибка сохранения'); }
                }}
                className="py-3 px-6 rounded-lg bg-[#3b1f6b] hover:bg-[#4b2f7b] text-[#f3e8ff] font-bold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <span>⭐</span>
                <span>Сохранить в книгу</span>
              </button>
            </div>

            {/* Stats */}
            <div className="mt-6 pt-4 border-t border-border/30 flex items-center justify-between text-sm text-[#f3e8ff]/50">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Heart size={14} />
                  {likes} лайков
                </span>
                <span className="flex items-center gap-1">
                  <Copy size={14} />
                  {prompt.copies} копий
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span>Для:</span>
                {prompt.targetModels.map((model) => (
                  <span key={model} className="px-2 py-0.5 rounded bg-primary/20 text-primary text-xs">
                    {model}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
