import { redirect } from 'next/navigation';
// old footer link /affiliates -> the new affiliate page
export default function Affiliates() { redirect('/affiliate'); }
