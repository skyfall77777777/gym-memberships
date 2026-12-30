import PageHead from '@/components/PageHead';

export const metadata = {
  title: 'About Us'
};

const ACHIEVEMENTS = [
  ['500+', 'Members coached'],
  ['5', 'Specialist trainers'],
  ['20+', 'Community events'],
  ['6', 'Days of classes each week']
];

const REASONS = [
  ['Qualified coaches', 'Guidance on form and programming.'],
  ['Clear pricing', 'Every plan and benefit listed.'],
  ['Long hours', 'Early mornings to late evenings.'],
  ['Progress tracking', 'Attendance, workout and diet plans online.']
];

const FACILITIES = [
  ['Strength zone', 'Racks, benches, dumbbells.'],
  ['Cardio zone', 'Treadmills, bikes, rowers.'],
  ['Studio', 'Yoga and Zumba classes.'],
  ['Functional area', 'Sleds, ropes, kettlebells.'],
  ['Changing rooms', 'Lockers and showers.'],
  ['Support', 'Drinking water and first-aid kit.']
];

export default function AboutPage() {
  return (
    <>
      <PageHead title="About us" subtitle="Who we are and why we train" />
      <section>
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-6">
              <h2>Our gym and history</h2>
              <p>
                IronPulse began as a small training room with a few barbells and a
                simple idea: coach every member properly. Replace this paragraph with
                your own founding year and story.
              </p>
            </div>
            <div className="col-lg-6">
              <h2>Mission</h2>
              <p>Make strength and fitness approachable for everyone in our community.</p>
              <h2>Vision</h2>
              <p>To be the gym people recommend for honest coaching and a friendly floor.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="soft">
        <div className="container">
          <h2 className="mb-4">Achievements (sample, edit before publishing)</h2>
          <div className="row g-3">
            {ACHIEVEMENTS.map(([stat, label]) => (
              <div className="col-md-6 col-lg-3" key={label}>
                <div className="card card-hover h-100">
                  <div className="card-body">
                    <h3 className="h5">{stat}</h3>
                    <p className="mb-0">{label}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="container">
          <h2 className="mb-4">Why choose our gym?</h2>
          <div className="row g-3">
            {REASONS.map(([title, desc]) => (
              <div className="col-md-6 col-lg-3" key={title}>
                <div className="card card-hover h-100">
                  <div className="card-body">
                    <h3 className="h5">{title}</h3>
                    <p className="mb-0">{desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="soft">
        <div className="container">
          <h2 className="mb-4">Facilities</h2>
          <div className="row g-3">
            {FACILITIES.map(([title, desc]) => (
              <div className="col-md-4" key={title}>
                <div className="card card-hover h-100">
                  <div className="card-body">
                    <h3 className="h5">{title}</h3>
                    <p className="mb-0">{desc}</p>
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
