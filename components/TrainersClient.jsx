'use client';

import { useMemo, useState } from 'react';
import { useStore } from './StoreProvider';
import FallbackImage from './FallbackImage';

export default function TrainersClient() {
  const { data } = useStore();
  const [query, setQuery] = useState('');
  const [spec, setSpec] = useState('');

  const list = data?.trainers || [];
  const specializations = useMemo(
    () => [...new Set(list.map(t => t.specialization))],
    [list]
  );

  const found = list.filter(
    t =>
      (!spec || t.specialization === spec) &&
      (t.name + t.qualifications + t.specialization)
        .toLowerCase()
        .includes(query.toLowerCase())
  );

  if (!data) return null;

  return (
    <>
      <div className="row g-2 mb-4">
        <div className="col-md-8">
          <input
            id="q"
            className="form-control"
            placeholder="Search by name or qualification"
            aria-label="Search trainers"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <select
            id="spec"
            className="form-select"
            aria-label="Specialization"
            value={spec}
            onChange={e => setSpec(e.target.value)}
          >
            <option value="">All specializations</option>
            {specializations.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="row g-3" id="trainers">
        {found.length ? (
          found.map((t, i) => (
            <div className="col-md-6 col-lg-4" key={t.id}>
              <div className="card card-hover h-100 overflow-hidden">
                <FallbackImage
                  src={t.photo}
                  label={t.name}
                  index={i}
                  className="avatar"
                />
                <div className="card-body">
                  <h3 className="h5">{t.name}</h3>
                  <span className="badge text-bg-dark">{t.specialization}</span>
                  <p className="mt-2 mb-0">
                    {t.experience} years experience
                    <br />
                    {t.qualifications}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No trainers match your search.</p>
        )}
      </div>
    </>
  );
}
