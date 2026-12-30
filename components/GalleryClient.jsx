'use client';

import { useMemo, useState } from 'react';
import { placeholder } from '@/lib/helpers';
import FallbackImage from './FallbackImage';

/* To use real photos, set src, e.g. { cat:'Equipment', title:'Racks', src:'/images/racks.jpg' } */
const RAW_ITEMS = [
  ['Interior', 'Main floor'],
  ['Interior', 'Reception'],
  ['Equipment', 'Squat racks'],
  ['Equipment', 'Cardio machines'],
  ['Workouts', 'Group session'],
  ['Workouts', 'Yoga class'],
  ['Trainers', 'Coaching'],
  ['Events', 'Lifting meet'],
  ['Before/After', 'Before (sample)'],
  ['Before/After', 'After (sample)']
];

export default function GalleryClient() {
  const items = useMemo(
    () => RAW_ITEMS.map(([cat, title], i) => ({ cat, title, src: placeholder(title, i) })),
    []
  );
  const categories = useMemo(
    () => ['All', ...new Set(items.map(x => x.cat))],
    [items]
  );

  const [cat, setCat] = useState('All');
  const [at, setAt] = useState(0);

  const shown = cat === 'All' ? items : items.filter(x => x.cat === cat);
  const current = shown[at] || shown[0];

  const openModal = index => {
    setAt(index);
    const el = document.getElementById('box');
    if (el && window.bootstrap?.Modal) {
      window.bootstrap.Modal.getOrCreateInstance(el).show();
    }
  };

  const step = delta => {
    if (!shown.length) return;
    setAt(prev => (prev + delta + shown.length) % shown.length);
  };

  return (
    <>
      <section>
        <div className="container">
          <div className="mb-4 d-flex flex-wrap gap-2" id="filters">
            {categories.map(c => (
              <button
                key={c}
                type="button"
                className={`btn ${c === cat ? 'btn-accent' : 'btn-outline-light'}`}
                onClick={() => {
                  setCat(c);
                  setAt(0);
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="row g-3" id="grid">
            {shown.map((x, i) => (
              <div className="col-6 col-md-4 col-lg-3" key={`${x.cat}-${x.title}`}>
                <button
                  type="button"
                  className="gallery-item"
                  onClick={() => openModal(i)}
                >
                  <FallbackImage
                    src={x.src}
                    label={x.title}
                    index={i}
                    className="gallery-img rounded-3"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="modal fade" id="box" tabIndex={-1} aria-label="Image viewer">
        <div className="modal-dialog modal-xl modal-dialog-centered">
          <div className="modal-content bg-dark text-white">
            <div className="modal-header">
              <h5 className="modal-title" id="cap">
                {current?.title}
              </h5>
              <button
                type="button"
                className="btn-close btn-close-white"
                data-bs-dismiss="modal"
                aria-label="Close"
              />
            </div>
            {current && <img id="big" className="w-100" src={current.src} alt={current.title} />}
            <div className="modal-footer justify-content-between">
              <button
                type="button"
                className="btn btn-outline-light"
                id="prev"
                onClick={() => step(-1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-outline-light"
                id="next"
                onClick={() => step(1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
