import React from 'react';
import { Modals, ProjectDrawer, TaskDrawer } from './components/Overlays';
import { MobileTabbar, Sidebar, SignInScreen, Toasts, Topbar } from './components/Shell';
import { AppProvider, useApp } from './context/AppContext';
import AnalyticsPage from './pages/AnalyticsPage';
import CalendarPage from './pages/CalendarPage';
import DashboardPage from './pages/DashboardPage';
import HelpPage from './pages/HelpPage';
import ProjectsPage from './pages/ProjectsPage';
import SettingsPage from './pages/SettingsPage';
import TasksPage from './pages/TasksPage';
import TeamPage from './pages/TeamPage';

function SkerryDesk() {
  const { state, route } = useApp();

  if (!state.signedIn) {
    return (
      <>
        <SignInScreen />
        <Toasts />
      </>
    );
  }

  let pageView;
  switch (route.page) {
    case 'projects':
      pageView = <ProjectsPage />;
      break;
    case 'tasks':
      pageView = <TasksPage />;
      break;
    case 'calendar':
      pageView = <CalendarPage />;
      break;
    case 'analytics':
      pageView = <AnalyticsPage />;
      break;
    case 'team':
      pageView = <TeamPage />;
      break;
    case 'settings':
      pageView = <SettingsPage />;
      break;
    case 'help':
      pageView = <HelpPage />;
      break;
    case 'dashboard':
    default:
      pageView = <DashboardPage />;
      break;
  }

  return (
    <>
      <div className="app">
        <Sidebar />
        <div className="app__right">
          <Topbar />
          <main className="main">{pageView}</main>
        </div>
      </div>
      <MobileTabbar />
      {route.page === 'projects' && route.sub && <ProjectDrawer projectId={route.sub} />}
      {route.page === 'tasks' && route.sub === 'board' && route.detail && (
        <TaskDrawer taskId={route.detail} />
      )}
      <Modals />
      <Toasts />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <SkerryDesk />
    </AppProvider>
  );
}
