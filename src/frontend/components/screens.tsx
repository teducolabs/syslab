'use client';

// App screens read localStorage and the query string while rendering, so they render in the browser only
import dynamic from 'next/dynamic';

export const EditorScreen = dynamic(() => import('../views/EditorPage').then((m) => m.EditorPage), { ssr: false });
export const ProjectListScreen = dynamic(() => import('../views/ProjectListPage').then((m) => m.ProjectListPage), { ssr: false });
export const SettingsScreen = dynamic(() => import('../views/SettingsPage').then((m) => m.SettingsPage), { ssr: false });
export const CompareScreen = dynamic(() => import('../views/ComparePage').then((m) => m.ComparePage), { ssr: false });
