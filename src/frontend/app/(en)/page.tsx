import { JsonLd } from '../../components/JsonLd';
import { homePath } from '../../seo/locales';
import { findPage, pageMetadata } from '../../seo/pages';
import { LandingPage } from '../../views/LandingPage';

const page = findPage(homePath('en'))!;

export const metadata = pageMetadata(page);

export default function Page() {
  return (
    <>
      <JsonLd data={page.jsonLd} />
      <LandingPage locale="en" />
    </>
  );
}
