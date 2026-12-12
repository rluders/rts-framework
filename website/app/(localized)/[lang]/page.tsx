import { notFound } from 'next/navigation';
import { HomePage } from '@/components/home-page';
import { isLanguage } from '@/lib/i18n';

export const metadata = {
  title: 'Cohors — Real-Time Strategy Framework',
  description:
    'A modular, open-source framework for building real-time strategy games with Godot 4.',
};

export default async function LocalizedHomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return <HomePage locale={lang} />;
}
