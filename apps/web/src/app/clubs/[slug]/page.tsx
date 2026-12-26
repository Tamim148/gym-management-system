import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ClubPage } from '@/components/storefront/ClubPage';
import { CLUBS } from '@/components/storefront/content';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => CLUBS.map(({ slug }) => ({ slug }));

const findClub = async (params: Props['params']) => {
  const { slug } = await params;
  return CLUBS.find((c) => c.slug === slug) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { label } = await findClub(params);
  return {
    title: `${label} gym | Vintage Aesthetics Gym`,
    description: `Walk the floor at Vintage Aesthetics ${label}, then check live crowd numbers, quiet hours, classes, coaches and directions.`,
  };
}

export default async function Page({ params }: Props) {
  return <ClubPage club={await findClub(params)} />;
}
