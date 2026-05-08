import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
import App from '@/App.jsx';
import { AppSidebar } from '@/components/AppSidebar';

export function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <>
      <AppSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      {!isSidebarOpen && (
        <button
          className="sidebar-trigger-button"
          type="button"
          aria-label="Open sidebar"
          onClick={() => setIsSidebarOpen(true)}
        >
          <Menu size={18} />
        </button>
      )}
      <div className={isSidebarOpen ? 'app-content app-content-sidebar-open' : 'app-content'}>
        <Toaster
          className="app-toaster"
          position="top-center"
          richColors
          closeButton
          duration={2500}
        />
        <App />
      </div>
    </>
  );
}
