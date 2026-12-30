export default function PageHead({ title, subtitle }) {
  return (
    <div className="page-head">
      <div className="container">
        <h1>{title}</h1>
        <p className="mb-0">{subtitle}</p>
      </div>
    </div>
  );
}
