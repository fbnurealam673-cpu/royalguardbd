import Link from 'next/link';
import MediaLibrary from '@/components/admin/MediaLibrary';
import ApplicantFiles from '@/components/admin/ApplicantFiles';

export const metadata = { title: 'Media Library' };

export default function Page({ searchParams }) {
  const files = searchParams?.tab === 'files';
  const tab = (on) => `rounded-lg px-4 py-2 text-sm font-medium transition ${on ? 'bg-primary text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`;
  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-slate-900">Media Library</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          {files
            ? 'চাকরির আবেদনে পাঠানো CV (PDF/DOCX) আর ছবি এখানে থাকে। "দেখুন" চাপলে ব্রাউজারে খুলবে, "Download" চাপলে কম্পিউটারে সেভ হবে।'
            : 'আপলোড করা সব ছবি এখানে জমা থাকে। প্রোডাক্ট বা ক্যাটাগরি এডিট করার সময় এখান থেকে ছবি বাছাই করা যায়।'}
        </p>
      </div>
      <div className="mb-4 inline-flex gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
        <Link href="/admin/media" className={tab(!files)}>Images</Link>
        <Link href="/admin/media?tab=files" className={tab(files)}>Applicant files (CV)</Link>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        {files ? <ApplicantFiles mode="manage" /> : <MediaLibrary mode="manage" />}
      </div>
    </div>
  );
}
