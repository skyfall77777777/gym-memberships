import PageHead from '@/components/PageHead';
import AdminDashboardClient from '@/components/AdminDashboardClient';

export const metadata = {
  title: 'Admin Dashboard',
  robots: { index: false }
};

export default function AdminPage() {
  return (
    <>
      <PageHead
        title="Admin dashboard"
        subtitle="Demo logins: admin / Admin@123 (full) · staff / Staff@123 (limited)"
      />
      <section>
        <div className="container">
          <AdminDashboardClient />
        </div>
      </section>
    </>
  );
}
