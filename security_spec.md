# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **User Isolation & Admin Oversight**: `/users/{userId}` contains PII (`email`, `displayName`) and is readable only by `request.auth.uid == userId` or verified admins (`isAdmin()`). Listing `/users` or `collectionGroup('diagnoses')` is strictly restricted to `isAdmin()`.
2. **Open User Sign-Up & Self-Service Account Deletion**: Any verified Google user can create their own `/users/{userId}` profile and delete their own `/users/{userId}` document and subcollection records.
3. **Master Gate on Diagnoses**: A diagnosis record in `/users/{userId}/diagnoses/{diagnosisId}` requires `userId == request.auth.uid` on create/update/delete.
4. **Admin-Controlled Diseases**: `/diseases/{diseaseId}` can be read by anyone signed in, but only written/deleted by verified `isAdmin()`.
5. **Strict Schema & Bounds**: Every string has explicit `.size()` bounds, arrays are bounded, and `hasOnly` prevents shadow fields.
