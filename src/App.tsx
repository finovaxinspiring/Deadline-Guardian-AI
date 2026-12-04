import React from 'react';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { CommandCenter } from '@/components/CommandCenter/CommandCenter';
import { useOpportunities } from '@/hooks/useOpportunities';
import { Priority, ApplicationStatus } from '@/types';

// Thin wrapper that extracts stats for the Header from the same source of truth
const AppInner: React.FC = () => {
  const { opportunities } = useOpportunities();

  const stats = {
    total: opportunities.length,
    critical: opportunities.filter(o => o.priority === Priority.CRITICAL).length,
    submitted: opportunities.filter(o => o.status === ApplicationStatus.SUBMITTED).length,
    accepted: opportunities.filter(o => o.status === ApplicationStatus.ACCEPTED).length,
  };

  return (
    <div className="min-h-screen bg-haunt-bg text-ghost-white flex flex-col font-body">
      <Header stats={stats} />
      <CommandCenter />
      <Footer />
    </div>
  );
};

// NOTE: useOpportunities loads from localStorage — it must live here so Header and
// CommandCenter share the same instance. CommandCenter has its own call, which is
// fine because React deduplicates localStorage reads via the initialized guard.
// For a larger app this would move to context, but hooks suffice at this scale.
export const App: React.FC = () => <AppInner />;

export default App;
