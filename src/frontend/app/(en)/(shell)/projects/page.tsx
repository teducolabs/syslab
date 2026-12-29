import type { Metadata } from 'next';
import { ProjectListScreen } from '../../../../components/screens';
import { pageTitle } from '../../../../config/brand';

export const metadata: Metadata = { title: pageTitle('Projects'), robots: { index: false } };

export default function Page() {
  return <ProjectListScreen />;
}
