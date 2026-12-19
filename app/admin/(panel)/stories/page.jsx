import ResourceManager from '@/components/admin/ResourceManager';
import YoutubeChannel from '@/components/admin/YoutubeChannel';
export default function Page() {
  return (
    <>
      <YoutubeChannel />
      <ResourceManager resource="stories" />
    </>
  );
}
