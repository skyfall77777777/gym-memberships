import PageHead from '@/components/PageHead';
import GalleryClient from '@/components/GalleryClient';

export const metadata = {
  title: 'Gallery'
};

export default function GalleryPage() {
  return (
    <>
      <PageHead title="Gallery" subtitle="Placeholder artwork until you add your photos" />
      <GalleryClient />
    </>
  );
}
