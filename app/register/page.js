import { Suspense } from 'react';
import PageHead from '@/components/PageHead';
import RegisterClient from '@/components/RegisterClient';

export const metadata = {
  title: 'Join Now'
};

export default function RegisterPage() {
  return (
    <>
      <PageHead
        title="Online registration"
        subtitle="Create your account, then pay from your member portal"
      />
      <section>
        <div className="container">
          <Suspense fallback={null}>
            <RegisterClient />
          </Suspense>
        </div>
      </section>
    </>
  );
}
