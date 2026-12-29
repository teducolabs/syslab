import React from 'react';
import { RootDocument } from '../../components/RootDocument';

export { rootMetadata as metadata, rootViewport as viewport } from '../../components/RootDocument';

export default function ZhLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale="zh">{children}</RootDocument>;
}
