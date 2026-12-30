'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CONFIG } from '@/lib/config';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ScheduleClient() {
  const [day, setDay] = useState('Mon');

  useEffect(() => {
    setDay(DAYS[(new Date().getDay() + 6) % 7] || 'Mon');
  }, []);

  const classes = CONFIG.timetable
    .filter(c => c[0].includes(day))
    .sort((a, b) => a[1].localeCompare(b[1]));

  return (
    <>
      <div className="d-flex flex-wrap gap-2 mb-4" id="days">
        {DAYS.map(d => (
          <button
            key={d}
            type="button"
            className={`btn ${d === day ? 'btn-accent' : 'btn-outline-light'}`}
            onClick={() => setDay(d)}
          >
            {d}
          </button>
        ))}
      </div>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>Time</th>
              <th>Class</th>
              <th>Coach</th>
              <th />
            </tr>
          </thead>
          <tbody id="classes">
            {classes.map(([, time, name, coach], i) => (
              <tr key={`${time}-${name}-${i}`}>
                <td>{time}</td>
                <td>{name}</td>
                <td>{coach}</td>
                <td className="text-end">
                  <Link
                    className="btn btn-sm btn-outline-light"
                    href={`/trial?class=${encodeURIComponent(name)}`}
                  >
                    Try it
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
