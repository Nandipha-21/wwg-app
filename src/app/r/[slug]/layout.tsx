import type { Metadata } from 'next';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';

async function getReleaseMetadata(slug: string): Promise<{ title: string; description: string }> {
  'use cache';

  if (!slug) {
    return { title: 'WWG Release', description: 'View credits on WWG.' };
  }

  const q = query(collection(db, 'releases'), where('slug', '==', slug));
  const snap = await getDocs(q);

  if (snap.empty) {
    return { title: 'WWG Release', description: 'View credits on WWG.' };
  }

  const data = snap.docs[0].data();
  return {
    title: `${data.title} by @${data.ownerHandle}`,
    description: `A ${data.type} released on WWG. See who made it.`,
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { title, description } = await getReleaseMetadata(slug);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
    twitter: {
      title,
      description,
    },
  };
}

export default function ReleaseLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}