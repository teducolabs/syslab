import type { Metadata } from 'next';
import { CompareScreen } from '../../../../components/screens';
import { pageTitle } from '../../../../config/brand';

export const metadata: Metadata = { title: pageTitle('Compare'), robots: { index: false } };

export default function Page() {
  return <CompareScreen />;
}
