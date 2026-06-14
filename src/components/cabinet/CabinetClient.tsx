'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { OverviewTab } from './OverviewTab';
import { MyPromptsTab } from './MyPromptsTab';
import { SavedTab } from './SavedTab';
import { cabinetStatsFromMyUploads } from './cabinetUploadsStats';
import { CabinetOverview, CabinetStats, MyUpload, UserMe } from '@/types';
import { LayoutDashboard, FileText, BookOpen } from 'lucide-react';

interface CabinetClientProps {
  initialData: CabinetOverview;
}

type TabId = 'overview' | 'prompts' | 'saved';

interface Tab {
  id: TabId;
  label: string;
  icon: React.ReactNode;
}

const tabs: Tab[] = [
  { id: 'overview', label: 'Обзор', icon: <LayoutDashboard size={18} /> },
  { id: 'prompts', label: 'Мои промпты', icon: <FileText size={18} /> },
  { id: 'saved', label: 'Сохраненные', icon: <BookOpen size={18} /> },
];

export function CabinetClient({ initialData }: CabinetClientProps) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [user, setUser] = useState<UserMe & { avatar_url?: string; can_claim_bonus: boolean }>(initialData.user);
  const [stats, setStats] = useState(initialData.stats);
  const [topPrompt, setTopPrompt] = useState(initialData.top_prompt);
  const [myUploads, setMyUploads] = useState<MyUpload[]>([]);
  const [myUploadsLoading, setMyUploadsLoading] = useState(true);
  const [myUploadsError, setMyUploadsError] = useState('');

  const fetchMyUploads = useCallback(async () => {
    setMyUploadsLoading(true);
    setMyUploadsError('');
    try {
      const res = await fetch('/api/prompts/my-uploads', { credentials: 'include' });
      const data = (await res.json()) as { prompts?: MyUpload[]; detail?: string };
      if (!res.ok) {
        throw new Error(
          typeof data.detail === 'string' ? data.detail : 'Не удалось загрузить промпты',
        );
      }
      setMyUploads(data.prompts ?? []);
    } catch (e) {
      setMyUploadsError(e instanceof Error ? e.message : 'Ошибка загрузки');
      setMyUploads([]);
    } finally {
      setMyUploadsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchMyUploads();
  }, [fetchMyUploads]);

  useEffect(() => {
    if (activeTab === 'prompts') {
      void fetchMyUploads();
    }
  }, [activeTab, fetchMyUploads]);

  useEffect(() => {
    if (!myUploadsLoading && !myUploadsError) {
      setStats((prev) => ({ ...prev, ...cabinetStatsFromMyUploads(myUploads) }));
    }
  }, [myUploads, myUploadsLoading, myUploadsError]);

  const handleBonusClaimed = (newTokens: number) => {
    setUser(prev => ({ ...prev, tokens: newTokens, can_claim_bonus: false }));
  };

  const handleStatsUpdate = useCallback((newStats: Partial<CabinetStats>) => {
    setStats((prev) => ({ ...prev, ...newStats }));
  }, []);

  const handleAvatarUpdated = (avatarUrl: string) => {
    setUser((prev) => ({ ...prev, avatar_url: avatarUrl }));
    window.dispatchEvent(
      new CustomEvent<{ avatar_url: string }>('magikbook-avatar-updated', {
        detail: { avatar_url: avatarUrl },
      }),
    );
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-12 md:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-5xl mx-auto"
        >
          {/* Header */}
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-5xl font-cinzel font-bold text-foreground mb-4">
              Кабинет Мага
            </h1>
            <p className="text-foreground/70 max-w-xl mx-auto">
              Управляйте своими промптами, отслеживайте статистику и получайте награды
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex justify-center mb-8">
            <div className="inline-flex items-center gap-2 p-1.5 rounded-2xl bg-card/80 border border-primary/30">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-primary/20 text-primary border border-primary/50'
                      : 'text-foreground/70 hover:text-foreground hover:bg-primary/10'
                  }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'overview' && (
              <OverviewTab
                user={user}
                stats={stats}
                topPrompt={topPrompt}
                myUploads={myUploads}
                onBonusClaimed={handleBonusClaimed}
                onAvatarUpdated={handleAvatarUpdated}
              />
            )}
            {activeTab === 'prompts' && (
              <MyPromptsTab
                uploads={myUploads}
                loading={myUploadsLoading}
                error={myUploadsError}
                onRetry={() => void fetchMyUploads()}
              />
            )}
            {activeTab === 'saved' && (
              <SavedTab onStatsUpdate={handleStatsUpdate} />
            )}
          </motion.div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
}
