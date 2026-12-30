import { Suspense } from 'react';
import PageHead from '@/components/PageHead';
import ContactClient from '@/components/ContactClient';

export const metadata = {
  title: 'Contact Us'
};

export default function ContactPage() {
  return (
    <>
      <PageHead title="Contact us" subtitle="Visit, call or message us" />
      <section>
        <div className="container">
          <Suspense fallback={null}>
            <ContactClient />
          </Suspense>
        </div>
      </section>
    </>
  );
}
