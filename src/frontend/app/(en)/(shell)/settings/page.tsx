import type { Metadata } from 'next';
import { SettingsScreen } from '../../../../components/screens';
import { pageTitle } from '../../../../config/brand';

export const metadata: Metadata = { title: pageTitle('Settings'), robots: { index: false } };

export default function Page() {
  return <SettingsScreen />;
}
