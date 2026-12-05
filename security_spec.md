# Security Specification — Eileen Storefront & Admin

## 1. Data Invariants
1. Customers can only read/write their own `users/{uid}` profile, `addresses`, `wishlist`, and `cart`. They cannot self-assign `status: 'blocked'` bypasses or create `employees` records.
2. Only verified `Super Admin` (`kosaiabdallh2000@gmail.com` or active `super_admin` employee) can create, update, or suspend `employees` and `staff_invitations`. Staff cannot escalate their own `roleId`.
3. `product_costs` and `order_financials` and `audit_logs` are strictly hidden from customers and guests.
4. `audit_logs` and `inventory_movements` are append-only: `update` and `delete` are permanently denied.
5. `orders` creation requires valid positive USD totals, `orderStatus == 'pending'`, `currency == 'USD'`, atomic creation of `order_tracking/{trackingLookupId}` via `existsAfter`, and strict ownership (`customerId == request.auth.uid` when signed in, or `isGuest == true && customerId == null` for guests).
6. Guests can NEVER list `orders` or read PII from `order_tracking` (which stores zero PII and disallows `list`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Privilege Escalation on Registration:** Signed-in customer attempts `setDoc(doc(db, 'employees', uid), { roleId: 'super_admin', status: 'active' })`.
2. **Self-Role Escalation:** Active `order_manager` attempts `updateDoc(doc(db, 'employees', uid), { roleId: 'super_admin' })`.
3. **PII Blanket Read:** Customer A attempts `getDoc(doc(db, 'users', customerB_uid))` or `getDocs(collection(db, 'users'))`.
4. **Shadow Field Injection on Order:** Guest creates an order injecting `{ isAdminOverride: true }` or `grandTotalUsd: -50`.
5. **Pre-Confirmed Order Spoofing:** Customer creates an order with `orderStatus: 'delivered'` and `paymentStatus: 'paid'`.
6. **Wholesale Cost Exposure:** Customer attempts `getDoc(doc(db, 'product_costs', variantId))` or `getDoc(doc(db, 'order_financials', orderId))`.
7. **Audit Log Tampering:** Even `Super Admin` attempts `deleteDoc(doc(db, 'audit_logs', logId))` or `updateDoc(...)`.
8. **Inventory Ledger Tampering:** Staff attempts `updateDoc(doc(db, 'inventory_movements', id), { qtyDelta: 999 })`.
9. **ID Poisoning:** Attacker sends a 2KB document ID or invalid characters (`../admin`) to `users/{id}` or `orders/{id}`.
10. **Email Spoofing:** User with `email_verified: false` matching admin email attempts staff write.
11. **Guest Order Enumeration:** Unauthenticated user runs `getDocs(collection(db, 'orders'))` or `getDocs(collection(db, 'order_tracking'))`.
12. **Fake Timestamp Forgery:** User creates an order or review with a backdated `createdAt` instead of `request.time`.
