import { Outlet } from 'react-router-dom';

import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';

export const AppShell = () => {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-y-auto px-10 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppShell;
