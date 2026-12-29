import type { Metadata } from 'next';
import { EditorScreen } from '../../../components/screens';
import { pageTitle } from '../../../config/brand';

export const metadata: Metadata = { title: pageTitle('Editor'), robots: { index: false } };

export default function Page() {
  return <EditorScreen />;
}
