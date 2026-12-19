'use client';
// Sends shop events to every connected tool (GA4, Facebook Pixel, TikTok Pixel, GTM dataLayer).
// Safe to call anywhere: if a tool is not connected it simply does nothing.
const CUR = 'BDT';

export function track(event, { id, name, price = 0, qty = 1, orderNo, items } = {}) {
  if (typeof window === 'undefined') return;
  const w = window;
  const lines = items || [{ id, name, price, qty }];
  const value = lines.reduce((t, i) => t + Number(i.price || 0) * Number(i.qty || 1), 0);
  const ga = lines.map((i) => ({ item_id: String(i.id), item_name: i.name, price: Number(i.price || 0), quantity: Number(i.qty || 1) }));
  const ids = lines.map((i) => String(i.id));
  const fbBase = { content_ids: ids, content_type: 'product', value, currency: CUR };
  try {
    if (event === 'view_item') {
      w.gtag?.('event', 'view_item', { currency: CUR, value, items: ga });
      w.fbq?.('track', 'ViewContent', { ...fbBase, content_name: name });
      w.ttq?.track('ViewContent', { content_id: ids[0], content_name: name, content_type: 'product', value, currency: CUR });
    } else if (event === 'add_to_cart') {
      w.gtag?.('event', 'add_to_cart', { currency: CUR, value, items: ga });
      w.fbq?.('track', 'AddToCart', { ...fbBase, content_name: name });
      w.ttq?.track('AddToCart', { content_id: ids[0], content_name: name, content_type: 'product', value, currency: CUR, quantity: Number(qty) || 1 });
    } else if (event === 'begin_checkout') {
      w.gtag?.('event', 'begin_checkout', { currency: CUR, value, items: ga });
      w.fbq?.('track', 'InitiateCheckout', { ...fbBase, num_items: lines.length });
      w.ttq?.track('InitiateCheckout', { contents: lines.map((i) => ({ content_id: String(i.id), content_type: 'product' })), value, currency: CUR });
    } else if (event === 'purchase') {
      const key = 'dv_tracked_' + orderNo;
      if (sessionStorage.getItem(key)) return; // never count the same order twice (page refresh)
      sessionStorage.setItem(key, '1');
      w.gtag?.('event', 'purchase', { transaction_id: orderNo, currency: CUR, value, items: ga });
      w.fbq?.('track', 'Purchase', { ...fbBase, num_items: lines.length });
      w.ttq?.track('CompletePayment', { contents: lines.map((i) => ({ content_id: String(i.id), content_type: 'product' })), value, currency: CUR });
    }
    // GTM: push in GA4 ecommerce format so any tag inside GTM can use it
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ ecommerce: null });
    w.dataLayer.push({ event, ecommerce: { currency: CUR, value, transaction_id: orderNo, items: ga } });
  } catch {}
}
