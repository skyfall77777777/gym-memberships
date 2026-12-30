import PageHead from '@/components/PageHead';
import LoginClient from '@/components/LoginClient';

export const metadata = {
  title: 'Member Login',
  robots: { index: false }
};

export default function LoginPage() {
  return (
    <>
      <PageHead title="Member login" subtitle="Demo account: member / Member@123" />
      <section>
        <div className="container">
          <LoginClient />
        </div>
      </section>
    </>
  );
}
