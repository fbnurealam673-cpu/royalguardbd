import SettingsForm from '@/components/admin/SettingsForm';
export default function Page() {
  return <SettingsForm ids={['seo', 'tracking']} title="Tracking & SEO" password={false} status />;
}
