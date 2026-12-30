import Link from 'next/link';
import { money } from '@/lib/helpers';

export default function PlanCard({ plan }) {
  return (
    <div className="col-md-6 col-lg-4">
      <div className={`card card-hover plan h-100${plan.name === 'Yearly' ? ' featured' : ''}`}>
        <div className="card-body d-flex flex-column">
          <h3 className="h5">{plan.name}</h3>
          <div className="price">{money(plan.price)}</div>
          <p className="text-muted">{plan.days} days</p>
          <ul>
            {plan.benefits.split(';').map((b, i) => (
              <li key={i}>{b.trim()}</li>
            ))}
          </ul>
          <Link
            className="btn btn-accent mt-auto"
            href={`/register?plan=${encodeURIComponent(plan.id)}`}
          >
            Choose {plan.name}
          </Link>
        </div>
      </div>
    </div>
  );
}
