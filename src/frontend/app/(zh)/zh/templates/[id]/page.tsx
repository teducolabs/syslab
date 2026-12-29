import { JsonLd } from '../../../../../components/JsonLd';
import { templatePath } from '../../../../../seo/locales';
import { findPage, pageMetadata } from '../../../../../seo/pages';
import { TEMPLATES } from '../../../../../templates/templates';
import { TemplatePage } from '../../../../../views/TemplatePage';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => TEMPLATES.map((template) => ({ id: template.id }));

const getPage = async (params: Props['params']) => findPage(templatePath('zh', (await params).id))!;

export async function generateMetadata({ params }: Props) {
  return pageMetadata(await getPage(params));
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <JsonLd data={(await getPage(params)).jsonLd} />
      <TemplatePage key={id} locale="zh" id={id} />
    </>
  );
}
