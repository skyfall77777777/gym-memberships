import { Suspense } from 'react';
import PageHead from '@/components/PageHead';
import TrialClient from '@/components/TrialClient';

export const metadata = {
  title: 'Book a Free Trial'
};

export default function TrialPage() {
  return (
    <>
      <PageHead title="Book a free trial" subtitle="Pick a class and a day, and visit us" />
      <section>
        <div className="container">
          <Suspense fallback={null}>
            <TrialClient />
          </Suspense>
        </div>
      </section>
    </>
  );
}
