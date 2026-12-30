import PageHead from '@/components/PageHead';

export const metadata = {
  title: 'Privacy Policy'
};

export default function PrivacyPage() {
  return (
    <>
      <PageHead
        title="Privacy policy"
        subtitle="Template: have it reviewed before publishing"
      />
      <section>
        <div className="container">
          <p>
            We collect the details you enter at registration and in enquiries to manage
            your membership and reply to you. We do not sell them. You can ask us to
            see, correct or delete your data using the contact details below.
          </p>
          <p>
            <strong>This demo stores data only in your own browser.</strong>
          </p>
        </div>
      </section>
    </>
  );
}
