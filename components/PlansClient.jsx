'use client';

import { useStore } from './StoreProvider';
import PlanCard from './PlanCard';
import { money } from '@/lib/helpers';

export default function PlansClient() {
  const { data } = useStore();
  if (!data) return null;

  const { plans } = data;
  const rows = [
    ['Price', p => money(p.price)],
    ['Duration', p => `${p.days} days`],
    ['Cost per day', p => money(Math.round(p.price / p.days))],
    ['Benefits', p => p.benefits]
  ];

  return (
    <>
      <div className="row g-3" id="plans">
        {plans.map(plan => (
          <PlanCard key={plan.id} plan={plan} />
        ))}
      </div>
      <h2 className="mt-5 mb-3">Compare</h2>
      <div className="table-responsive">
        <table className="table table-bordered align-middle" id="compare">
          <thead>
            <tr>
              <th />
              {plans.map(p => (
                <th key={p.id}>{p.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, fn]) => (
              <tr key={label}>
                <th>{label}</th>
                {plans.map(p => (
                  <td key={p.id}>{fn(p)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
