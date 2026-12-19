import SettingsForm from '@/components/admin/SettingsForm';
export default function Page() { return <SettingsForm title="Appearance" password={false} ids={['appearance', 'general', 'marquee', 'hero', 'contact', 'social']} />; }
