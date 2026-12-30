import PageHead from '@/components/PageHead';
import MemberPortalClient from '@/components/MemberPortalClient';

export const metadata = {
  title: 'Member Portal',
  robots: { index: false }
};

export default function MemberPage() {
  return (
    <>
      <PageHead title="My membership" subtitle="Profile, payments, attendance and plans" />
      <section>
        <div className="container">
          <MemberPortalClient />
        </div>
      </section>
    </>
  );
}
