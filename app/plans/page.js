import PageHead from '@/components/PageHead';
import PlansClient from '@/components/PlansClient';

export const metadata = {
  title: 'Membership Plans'
};

export default function PlansPage() {
  return (
    <>
      <PageHead title="Membership plans" subtitle="Pick the length that suits you" />
      <section>
        <div className="container">
          <PlansClient />
        </div>
      </section>
    </>
  );
}
