import { redirect } from '@/i18n/routing';

// The locale root sends users to the sign-in screen; authenticated users are
// forwarded from there to their own home (doctor area or patient portal).
export default async function LocaleRoot({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect({ href: '/login', locale });
}
