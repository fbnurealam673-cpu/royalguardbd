import MediaLibrary from '@/components/admin/MediaLibrary';

export const metadata = { title: 'Media Library' };

export default function Page() {
  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-slate-900">Media Library</h1>
        <p className="mt-0.5 text-sm text-slate-500">আপলোড করা সব ছবি এখানে জমা থাকে। প্রোডাক্ট বা ক্যাটাগরি এডিট করার সময় এখান থেকে ছবি বাছাই করা যায়।</p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><MediaLibrary mode="manage" /></div>
    </div>
  );
}
