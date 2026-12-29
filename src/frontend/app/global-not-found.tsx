import type { Metadata } from 'next';
import { RootDocument, rootMetadata } from '../components/RootDocument';
import { pageTitle } from '../config/brand';
import { NotFoundPage } from '../views/NotFoundPage';

export { rootViewport as viewport } from '../components/RootDocument';

export const metadata: Metadata = { ...rootMetadata, title: pageTitle('Page not found') };

/** There is one root layout per language, so the 404 page brings its own document */
export default function GlobalNotFound() {
  return (
    <RootDocument locale="en">
      <NotFoundPage />
    </RootDocument>
  );
}
