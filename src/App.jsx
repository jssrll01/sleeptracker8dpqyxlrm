import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomeSkeleton from './skeletons/HomeSkeleton';
import LogSkeleton from './skeletons/LogSkeleton';
import HistorySkeleton from './skeletons/HistorySkeleton';
import InsightsSkeleton from './skeletons/InsightsSkeleton';
import SettingsSkeleton from './skeletons/SettingsSkeleton';
import ToolsSkeleton from './skeletons/ToolsSkeleton';
import GoalsSkeleton from './skeletons/GoalsSkeleton';
import HelpSkeleton from './skeletons/HelpSkeleton';
import SearchSkeleton from './skeletons/SearchSkeleton';
import ReportSkeleton from './skeletons/ReportSkeleton';

const Home = lazy(() => import('./pages/Home'));
const Log = lazy(() => import('./pages/Log'));
const History = lazy(() => import('./pages/History'));
const Insights = lazy(() => import('./pages/Insights'));
const Settings = lazy(() => import('./pages/Settings'));
const Tools = lazy(() => import('./pages/Tools'));
const Goals = lazy(() => import('./pages/Goals'));
const Help = lazy(() => import('./pages/Help'));
const Search = lazy(() => import('./pages/Search'));
const Report = lazy(() => import('./pages/Report'));
const NotFound = lazy(() => import('./pages/NotFound'));

const wrap = (C, S) => <Suspense fallback={<S />}><C /></Suspense>;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={wrap(Home, HomeSkeleton)} />
          <Route path="log" element={wrap(Log, LogSkeleton)} />
          <Route path="history" element={wrap(History, HistorySkeleton)} />
          <Route path="insights" element={wrap(Insights, InsightsSkeleton)} />
          <Route path="settings" element={wrap(Settings, SettingsSkeleton)} />
          <Route path="tools" element={wrap(Tools, ToolsSkeleton)} />
          <Route path="goals" element={wrap(Goals, GoalsSkeleton)} />
          <Route path="help" element={wrap(Help, HelpSkeleton)} />
          <Route path="search" element={wrap(Search, SearchSkeleton)} />
          <Route path="report" element={wrap(Report, ReportSkeleton)} />
          <Route path="*" element={wrap(NotFound, HomeSkeleton)} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
