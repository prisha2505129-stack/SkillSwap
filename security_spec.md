# SkillSwap Security Specification & Red-Team TDD

## 1. Data Invariants
1. **PII Isolation**: Private student PII (`email`, `rollNumber`, `mobileNumber`) MUST live strictly in `/users/{userId}` and MUST NEVER be readable or listable by any user other than `userId`. Public peer discovery reads ONLY `/publicProfiles/{userId}` where `isPublic == true`.
2. **Email Verification Gate**: All authenticated read/write operations require `request.auth != null && request.auth.token.email_verified == true`.
3. **Immutable Ownership & Timestamps**:
   - `createdAt` must equal `request.time` on creation and cannot change on update.
   - `updatedAt` must equal `request.time` on creation and update.
   - `fromUserId`, `toUserId`, `hostId`, `partnerId`, `participant1Id`, `participant2Id`, `senderId`, `uid` are immutable after document creation.
4. **Cross-User Request Integrity**:
   - A `skillRequests/{requestId}` document can ONLY be created by `fromUserId == request.auth.uid`, targeting an existing `publicProfiles/{toUserId}` user (`toUserId != request.auth.uid`), with `status == 'pending'`.
   - Only `toUserId` can transition `status` from `'pending'`/`'declined'` to `'accepted'` or `'declined'`.
   - Only `fromUserId` can transition `status` from `'pending'` to `'withdrawn'`.
   - Once `status` is `'accepted'` or `'withdrawn'`, the request reaches a terminal state and cannot be modified.
5. **Session Integrity**:
   - An `ExchangeSession` (`sessions/{sessionId}`) can ONLY be created by the recipient (`toUserId`) of an existing `skillRequests/{requestId}` document (`hostId == request.auth.uid`).
   - Only `hostId` or `partnerId` can read or update an active session; once `status` becomes `'completed'` or `'cancelled'`, it is terminally locked.
6. **Chat & Message Master Gate**:
   - A `chats/{chatId}` thread must reference two distinct existing `publicProfiles` users and can only be read/written by `participant1Id` or `participant2Id`.
   - Every `/chats/{chatId}/messages/{messageId}` operation checks the parent `/chats/{chatId}` document via `get()` (or `existsAfter()`/`getAfter()` during atomic batch creation) to verify membership.
   - `senderId` must equal `request.auth.uid`, and only the *other* participant may update `status` to `'read'`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **PII Cross-Read Attack**: User B attempts `get(/users/userA)` -> `PERMISSION_DENIED`.
2. **Ghost Field Injection on Profile**: User A creates `/publicProfiles/userA` with extra `isAdmin: true` -> `PERMISSION_DENIED` (`hasOnly`).
3. **Unverified Email Spoofing**: User with `email_verified: false` attempts to write `/publicProfiles/userA` -> `PERMISSION_DENIED`.
4. **Sender Spoofing on Request**: User B creates `/skillRequests/req1` with `fromUserId: "userA"` -> `PERMISSION_DENIED`.
5. **Self-Request Attack**: User A creates `/skillRequests/req1` with `fromUserId: "userA"` and `toUserId: "userA"` -> `PERMISSION_DENIED`.
6. **Orphaned Target Request**: User A sends `/skillRequests/req1` to non-existent `toUserId: "ghost_user"` -> `PERMISSION_DENIED` (`exists()`).
7. **State Shortcutting (Sender Self-Accept)**: Sender (User A) updates `/skillRequests/req1` to `status: "accepted"` -> `PERMISSION_DENIED`.
8. **Terminal State Replay**: Recipient updates already `'accepted'` `/skillRequests/req1` back to `'pending'` -> `PERMISSION_DENIED`.
9. **Blanket List Query Scraping**: User C lists `/skillRequests` without filtering by `fromUserId` or `toUserId` -> `PERMISSION_DENIED`.
10. **Path Variable ID Poisoning**: User A writes `/skillRequests/../../../etc/passwd` or 300-char ID -> `PERMISSION_DENIED` (`isValidId`).
11. **Chat Message Impersonation**: User C writes `/chats/userA_userB/messages/m1` -> `PERMISSION_DENIED` (Master Gate `get()`).
12. **Value Poisoning / Oversized Payload**: User A updates `sessions/s1` with a 10KB `notes` string -> `PERMISSION_DENIED` (`notes.size() <= 4000`).
