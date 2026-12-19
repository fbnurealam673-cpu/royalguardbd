import { getSettings } from '@/lib/settings';
import CheckoutForm from '@/components/CheckoutForm';

export default async function CheckoutPage() {
  const s = await getSettings();
  return <CheckoutForm s={{ deliveryDhaka: s.deliveryDhaka, deliveryOutside: s.deliveryOutside, bkashNumber: s.bkashNumber, nagadNumber: s.nagadNumber }} />;
}
