import PageHead from '@/components/PageHead';
import TrainersClient from '@/components/TrainersClient';

export const metadata = {
  title: 'Trainers'
};

export default function TrainersPage() {
  return (
    <>
      <PageHead title="Our trainers" subtitle="Sample profiles, edit them in the admin dashboard" />
      <section>
        <div className="container">
          <TrainersClient />
        </div>
      </section>
    </>
  );
}
