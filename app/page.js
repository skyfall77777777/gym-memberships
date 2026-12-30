import Link from 'next/link';
import HeroArt from '@/components/HeroArt';
import {
  BmiCalculator,
  IntroImage,
  PlanHighlights,
  ReviewsCarousel
} from '@/components/HomeDynamic';

export const metadata = {
  title: 'Home'
};

const FEATURED_SERVICES = [
  ['Weight training', 'Free weights, racks and machines.'],
  ['Yoga', 'Mobility, breathing and balance.'],
  ['CrossFit', 'High-intensity functional sessions.'],
  ['Weight loss', 'Training and food guidance together.']
];

const FAQS = [
  ['Do I need gym experience?', 'No. A coach can walk you through the basics on your first visit.'],
  ['What should I bring?', 'Training shoes, comfortable clothes, a towel and a water bottle.'],
  ['Can I try before joining?', 'Yes. Request a free trial and we will confirm a time.'],
  ['How do I renew?', 'Log in to the member portal and choose a plan under Pay or renew.'],
  ['I have a medical condition. Can I train?', 'Ask your doctor first, then tell your coach before you start.']
];

export default function HomePage() {
  return (
    <>
      <div className="hero">
        <div className="hero-scene" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="hero-ghost" aria-hidden="true">
          NO
          <br />
          LIMITS
        </div>
        <HeroArt />
        <div className="container-fluid hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Your training starts here</p>
            <h1>
              Train hard<span>Own it</span>
            </h1>
            <p className="hero-tags">
              Focused training
              <br />
              Honest coaching
              <br />
              Steady progress
            </p>
            <div className="d-flex flex-wrap align-items-center gap-4">
              <Link className="btn btn-accent btn-lg" href="/trial">
                Book a free trial
              </Link>
              <Link className="round-cta m-0" href="/services">
                <b aria-hidden="true">→</b> Explore programs
              </Link>
            </div>
            <div className="stats">
              <div>
                <strong>8</strong>Programs
              </div>
              <div>
                <strong>5</strong>Coaches
              </div>
              <div>
                <strong>6</strong>Days of classes
              </div>
            </div>
          </div>
          <div className="hero-side">
            <Link href="/plans">
              <em aria-hidden="true">🏋️</em>
              <span>
                Personal
                <br />
                <b>Training</b>
              </span>
              <i aria-hidden="true">→</i>
            </Link>
            <Link href="/about">
              <em aria-hidden="true">🏢</em>
              <span>
                Our gym
                <br />
                <b>Facilities</b>
              </span>
              <i aria-hidden="true">→</i>
            </Link>
            <Link href="/register">
              <em aria-hidden="true">★</em>
              <span>
                Start today
                <br />
                <b>Join Now</b>
              </span>
              <i aria-hidden="true">→</i>
            </Link>
          </div>
        </div>
      </div>

      <section>
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-6">
              <h2>Welcome to IronPulse</h2>
              <p>
                We are a neighbourhood gym built around good coaching. Train on your
                own, join a group class, or work one to one with a trainer.
              </p>
              <Link href="/about" className="btn btn-outline-light">
                About us
              </Link>
            </div>
            <div className="col-lg-6" id="intro">
              <IntroImage />
            </div>
          </div>
        </div>
      </section>

      <section className="soft">
        <div className="container">
          <h2 className="mb-4">Featured services</h2>
          <div className="row g-3">
            {FEATURED_SERVICES.map(([title, desc]) => (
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
          <Link className="btn btn-outline-light mt-4" href="/services">
            All services
          </Link>
        </div>
      </section>

      <section>
        <div className="container">
          <h2 className="mb-4">Membership highlights</h2>
          <PlanHighlights />
        </div>
      </section>

      <section className="soft">
        <div className="container">
          <h2 className="mb-4">What members say</h2>
          <ReviewsCarousel />
        </div>
      </section>

      <section>
        <div className="container">
          <div className="row gy-5 gx-4">
            <div className="col-lg-5">
              <h2>BMI calculator</h2>
              <p>
                A rough screening number for adults. It does not account for muscle
                mass and is not a diagnosis.
              </p>
              <BmiCalculator />
            </div>
            <div className="col-lg-7">
              <h2>Common questions</h2>
              <div className="accordion" id="faq">
                {FAQS.map(([q, a], i) => (
                  <div className="accordion-item" key={q}>
                    <h3 className="accordion-header">
                      <button
                        className="accordion-button collapsed"
                        type="button"
                        data-bs-toggle="collapse"
                        data-bs-target={`#q${i}`}
                      >
                        {q}
                      </button>
                    </h3>
                    <div
                      id={`q${i}`}
                      className="accordion-collapse collapse"
                      data-bs-parent="#faq"
                    >
                      <div className="accordion-body">{a}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="trial-band">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="mb-1">Try us before you join</h2>
            <p className="mb-0">Meet a coach and see the floor.</p>
          </div>
          <Link className="btn btn-light btn-lg" href="/trial">
            Book a free trial
          </Link>
        </div>
      </section>
    </>
  );
}
