# Spesifikasi Keamanan Firestore — RieByYou

## 1. Invarian Data
1. Semua dokumen pengguna (`customers/{userId}`) terisolasi berdasarkan `request.auth.uid == userId` atau `isAdmin()`.
2. Pelanggan hanya dapat membuat pesanan (`orders`, `customOrders`) dengan `customerUid == request.auth.uid`, status awal wajib `'Pesanan Masuk'`, dan untuk `customOrders` field `customerApprovedQuote` wajib `false` serta `quotedPrice == 0` saat dibuat.
3. Pelanggan tidak dapat memodifikasi harga, ongkos kirim GoSend, atau melompati status pesanan menjadi `'Selesai'` atau `'Sedang Diproses'`. Hanya admin terverifikasi (`isAdmin()`) yang dapat memberikan penawaran harga, mengonfirmasi ongkos kirim GoSend, dan memperbarui status proses.
4. Pelanggan hanya dapat menyetujui penawaran custom (`customerApprovedQuote: true`, `status: 'Menunggu Pembayaran'`) apabila status saat ini adalah `'Menunggu Persetujuan Harga'` dan `quotedPrice > 0`.
5. Hanya admin terverifikasi (`email_verified == true`) yang dapat menulis ke `products`, `storeSettings`, atau membaca seluruh daftar `customers`, `orders`, dan `customOrders`.
6. Semua stempel waktu (`createdAt`, `updatedAt`) wajib divalidasi dengan `request.time`.

## 2. Dirty Dozen Payloads (Penolakan Wajib PERMISSION_DENIED)
1. **Identity Spoofing pada Order**: User A membuat order dengan `customerUid: "user_B"`.
2. **Role Escalation pada Customer**: User mencoba menulis field bayangan `isAdmin: true` di `/customers/{uid}`.
3. **Auto-Approve Custom Order**: User membuat `customOrders` baru dengan `customerApprovedQuote: true` dan `status: "Menunggu Pembayaran"`.
4. **Price Tampering pada Custom Order**: User melakukan update `quotedPrice: 1000` pada `customOrders` miliknya.
5. **State Shortcutting pada Order**: User mengubah status order miliknya langsung ke `"Selesai"`.
6. **PII Leak (Cross-User Read)**: User A mencoba `get` `/customers/user_B`.
7. **Query Trust Abuse**: User A mencoba `list` `/orders` tanpa filter `where('customerUid', '==', uid)`.
8. **Shadow Field Injection pada Product**: Non-admin atau admin mengirim field tak dikenal `shadowFlag: true` ke `/products`.
9. **Resource Poisoning ID**: Mengakses atau membuat dokumen dengan ID > 128 karakter atau karakter ilegal `../evil`.
10. **Timestamp Spoofing**: Mengirim `createdAt` atau `updatedAt` mundur/palsu bukan `request.time`.
11. **Terminal State Mutation**: Non-admin mencoba mengubah order yang sudah berstatus `"Selesai"` atau `"Dibatalkan"`.
12. **Email Spoofing Admin**: Akun dengan email admin tetapi `email_verified: false` mencoba menulis ke `/products`.
