import React from 'react';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { CommandCenter } from '@/components/CommandCenter/CommandCenter';
import { useOpportunities } from '@/hooks/useOpportunities';
import { Priority, ApplicationStatus } from '@/types';

export const App: React.FC = () => {
  const opportunityStore = useOpportunities();
  const { opportunities } = opportunityStore;

  const stats = {
    total: opportunities.length,
    critical: opportunities.filter(o => o.priority === Priority.CRITICAL).length,
    submitted: opportunities.filter(o => o.status === ApplicationStatus.SUBMITTED).length,
    accepted: opportunities.filter(o => o.status === ApplicationStatus.ACCEPTED).length,
  };

  return (
    <div className="min-h-screen bg-haunt-bg text-ghost-white flex flex-col font-body">
      <Header stats={stats} />
      <CommandCenter opportunityStore={opportunityStore} />
      <Footer />
    </div>
  );
};

export default App;
