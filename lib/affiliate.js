// pure constants/helpers - safe to import from client components
export const KINDS = ['RoyalGuardBD customer', 'Friend of RoyalGuardBD', 'Interior designer / architect', 'Real-estate developer / builder', 'Contractor / construction professional', 'Hotel or resort owner', 'Other'];
export const CAP = 100000;        // max reward per referred customer (৳)
export const FRIEND_OFF = 500;    // friend's discount (৳)
export const FRIEND_MIN = 10000;  // minimum first-order value for the friend's discount (৳)
export const rewardFor = (amount, pct) => Math.min(CAP, Math.floor((Number(amount) || 0) * pct / 100));
export const STATUS_LABEL = { confirming: 'Being confirmed with the customer', pending: 'Waiting for the order', earned: 'Earned, payout due', paid: 'Paid', void: 'No reward' };
export const isRef = (c) => /^[A-Z0-9]{4,12}$/.test(String(c || '').trim().toUpperCase());
