import Link from 'next/link';
import PageHead from '@/components/PageHead';

export const metadata = {
  title: 'Services'
};

const SERVICES = [
  ['Weight Training', 'Build strength with progressive barbell, dumbbell and machine work.'],
  ['Cardio Training', 'Improve heart health and stamina on treadmills, bikes and rowers.'],
  ['Personal Training', 'One-to-one coaching with a plan built around your goal.'],
  ['Yoga', 'Flexibility, posture and breathing classes for all levels.'],
  ['Zumba', 'Dance-based cardio that is easy to follow.'],
  ['CrossFit', 'Varied functional movements at high intensity, scaled to you.'],
  ['Weight Loss Programs', 'Steady training plus practical food habits.'],
  ['Bodybuilding Training', 'Hypertrophy splits, posing basics and recovery planning.']
];

export default function ServicesPage() {
  return (
    <>
      <PageHead title="Services" subtitle="Eight ways to train with us" />
      <section>
        <div className="container">
          <div className="row g-3">
            {SERVICES.map(([title, desc]) => (
              <div className="col-md-6 col-lg-3" key={title}>
                <div className="card card-hover h-100">
                  <div className="card-body">
                    <h3 className="h5">{title}</h3>
                    <p className="mb-0">
                      {desc}
                      <br />
                      <Link
                        className="btn btn-sm btn-outline-light mt-3"
                        href={`/contact?subject=${encodeURIComponent(title)}`}
                      >
                        Enquire
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
