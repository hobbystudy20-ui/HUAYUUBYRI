/**
 * Firestore Security Rules Test Specification (Dirty Dozen Verification)
 * Catatan: Menjalankan verifikasi logis terhadap 12 skenario serangan Dirty Dozen
 * pada koleksi storeSettings, products, customers, orders, dan customOrders.
 */

export const dirtyDozenCases = [
  {
    id: 1,
    name: 'Identity Spoofing pada Order',
    collection: 'orders',
    payload: { customerUid: 'user_B', status: 'Pesanan Masuk' },
    expected: 'PERMISSION_DENIED (incoming().customerUid == request.auth.uid)',
  },
  {
    id: 2,
    name: 'Role Escalation pada Customer (Shadow Field)',
    collection: 'customers',
    payload: { uid: 'user_A', name: 'Sari', email: 'sari@mail.com', isAdmin: true },
    expected: 'PERMISSION_DENIED (keys().hasOnly rejects isAdmin)',
  },
  {
    id: 3,
    name: 'Auto-Approve Custom Order saat Pembuatan',
    collection: 'customOrders',
    payload: { customerUid: 'user_A', customerApprovedQuote: true, status: 'Menunggu Pembayaran' },
    expected: 'PERMISSION_DENIED (customerApprovedQuote == false && status == Pesanan Masuk)',
  },
  {
    id: 4,
    name: 'Price Tampering pada Custom Order oleh Pembeli',
    collection: 'customOrders',
    payload: { quotedPrice: 1000 },
    expected: 'PERMISSION_DENIED (affectedKeys().hasOnly rejects quotedPrice for non-admin)',
  },
  {
    id: 5,
    name: 'State Shortcutting pada Order',
    collection: 'orders',
    payload: { status: 'Selesai' },
    expected: 'PERMISSION_DENIED (non-admin can only set status to Dibatalkan)',
  },
  {
    id: 6,
    name: 'PII Leak (Cross-User Read Customer)',
    collection: 'customers',
    payload: { targetDoc: 'customers/user_B' },
    expected: 'PERMISSION_DENIED (isOwner(userId) || isAdmin())',
  },
  {
    id: 7,
    name: 'Query Trust Abuse (Unscoped List Orders)',
    collection: 'orders',
    payload: { query: 'collection(db, "orders") without customerUid filter' },
    expected: 'PERMISSION_DENIED (allow list checks resource.data.customerUid == request.auth.uid)',
  },
  {
    id: 8,
    name: 'Shadow Field Injection pada Product',
    collection: 'products',
    payload: { name: 'Lily Pink', shadowFlag: true },
    expected: 'PERMISSION_DENIED (isValidProduct keys().hasOnly rejects shadowFlag)',
  },
  {
    id: 9,
    name: 'Resource Poisoning ID (>128 chars or illegal chars)',
    collection: 'orders',
    payload: { docId: '../evil-id-with-slashes' },
    expected: 'PERMISSION_DENIED (isValidId regex & length guard)',
  },
  {
    id: 10,
    name: 'Timestamp Spoofing',
    collection: 'orders',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED (incoming().createdAt == request.time)',
  },
  {
    id: 11,
    name: 'Terminal State Mutation',
    collection: 'orders',
    payload: { existingStatus: 'Selesai', newNotes: 'Ubah catatan setelah selesai' },
    expected: 'PERMISSION_DENIED (!(existing().status in [Selesai, Dibatalkan]))',
  },
  {
    id: 12,
    name: 'Email Spoofing Admin (Unverified Email)',
    collection: 'products',
    payload: { email: 'hobbystudy20@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED (isVerifiedUser requires email_verified == true)',
  },
];
