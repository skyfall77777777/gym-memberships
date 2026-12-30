import PageHead from '@/components/PageHead';
import ScheduleClient from '@/components/ScheduleClient';

export const metadata = {
  title: 'Class Timetable'
};

export default function SchedulePage() {
  return (
    <>
      <PageHead title="Class timetable" subtitle="Sample timings. Edit them in lib/config.js." />
      <section>
        <div className="container">
          <ScheduleClient />
        </div>
      </section>
    </>
  );
}
