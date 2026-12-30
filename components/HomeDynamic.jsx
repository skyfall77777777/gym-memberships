'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStore } from './StoreProvider';
import PlanCard from './PlanCard';
import FallbackImage from './FallbackImage';

export function IntroImage() {
  return (
    <FallbackImage
      src=""
      label="Our training floor"
      index={1}
      className="img-fluid rounded-4"
    />
  );
}

export function PlanHighlights() {
  const { data } = useStore();
  if (!data) return null;

  return (
    <div className="row g-3" id="highlights">
      {data.plans.slice(0, 3).map(plan => (
        <PlanCard key={plan.id} plan={plan} />
      ))}
      <div>
        <Link className="btn btn-outline-light" href="/plans">
          Compare all plans
        </Link>
      </div>
    </div>
  );
}

export function ReviewsCarousel() {
  const { data } = useStore();
  const items = (data?.testimonials || []).filter(t => t.approved);

  if (!items.length) return null;

  return (
    <div id="reviews" className="carousel slide" data-bs-ride="carousel">
      <div className="carousel-inner text-center px-5">
        {items.map((t, i) => (
          <div className={`carousel-item${i === 0 ? ' active' : ''}`} key={t.id}>
            <div className="p-4">
              <div className="text-accent fs-4" aria-label={`${+t.rating} out of 5`}>
                {'★'.repeat(+t.rating)}
              </div>
              <p className="fs-5">{t.text}</p>
              <strong>{t.name}</strong>
            </div>
          </div>
        ))}
      </div>
      <button
        className="carousel-control-prev"
        type="button"
        data-bs-target="#reviews"
        data-bs-slide="prev"
      >
        <span className="carousel-control-prev-icon" />
        <span className="visually-hidden">Previous</span>
      </button>
      <button
        className="carousel-control-next"
        type="button"
        data-bs-target="#reviews"
        data-bs-slide="next"
      >
        <span className="carousel-control-next-icon" />
        <span className="visually-hidden">Next</span>
      </button>
    </div>
  );
}

export function BmiCalculator() {
  const [cm, setCm] = useState('');
  const [kg, setKg] = useState('');
  const [validated, setValidated] = useState(false);
  const [output, setOutput] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    setValidated(true);
    if (!e.currentTarget.checkValidity()) {
      setOutput('Enter height 100–250 cm and weight 30–300 kg.');
      return;
    }
    const v = Math.round((Number(kg) / (Number(cm) / 100) ** 2) * 10) / 10;
    const band =
      v < 18.5
        ? 'underweight'
        : v < 25
          ? 'healthy range'
          : v < 30
            ? 'overweight'
            : 'obesity range';
    setOutput(`Your BMI is ${v} (${band}, standard WHO bands).`);
  };

  return (
    <>
      <form
        id="bmi"
        className={`row g-2${validated ? ' was-validated' : ''}`}
        noValidate
        onSubmit={handleSubmit}
      >
        <div className="col-6">
          <label className="form-label" htmlFor="cm">
            Height (cm)
          </label>
          <input
            className="form-control"
            id="cm"
            type="number"
            min={100}
            max={250}
            required
            value={cm}
            onChange={e => setCm(e.target.value)}
          />
        </div>
        <div className="col-6">
          <label className="form-label" htmlFor="kg">
            Weight (kg)
          </label>
          <input
            className="form-control"
            id="kg"
            type="number"
            min={30}
            max={300}
            required
            value={kg}
            onChange={e => setKg(e.target.value)}
          />
        </div>
        <div className="col-12">
          <button className="btn btn-accent" type="submit">
            Calculate
          </button>
        </div>
      </form>
      <p className="mt-3 fs-5" id="bmiOut" role="status">
        {output}
      </p>
    </>
  );
}
