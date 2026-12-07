# API test run

Ran 2026-12-07T11:09:10.094Z against http://localhost:4000: 201 cases, 356 HTTP requests.

| Pass | Fail | Bug confirmed | Bug fixed |
| --- | --- | --- | --- |
| 173 | 0 | 28 | 0 |

| Case | Area | Title | Result | Bug | Detail |
| --- | --- | --- | --- | --- | --- |
| H-01 | Health | Health check reports DB connected | PASS |  |  |
| A-01 | Auth | Login by email returns profile, token and cookies | PASS |  |  |
| A-02 | Auth | Login by local phone format 01XXXXXXXXX is normalised | PASS |  |  |
| A-03 | Auth | Wrong password is rejected | PASS |  |  |
| A-04 | Auth | Unknown user is rejected with the same 401 | PASS |  |  |
| A-05 | Auth | Suspended account cannot log in | PASS |  |  |
| A-06 | Auth | Inactive account cannot log in | PASS |  |  |
| A-07 | Auth | Login payload validation (identifier too short) | PASS |  |  |
| A-08 | Auth | GET /auth/me keeps a Bangla-script name intact | PASS |  |  |
| A-09 | Auth | GET /auth/me without token is 401 | PASS |  |  |
| A-10 | Auth | GET /auth/me with a forged token is 401 | PASS |  |  |
| A-11 | Auth | Register a new member with a Bengali name | PASS |  |  |
| A-12 | Auth | Verify OTP with the issued code | PASS |  |  |
| A-13 | Auth | A used OTP cannot be replayed | PASS |  |  |
| A-14 | Auth | OTP locks after 3 wrong attempts | PASS |  |  |
| A-15 | Auth | Register with an existing phone is 409 | PASS |  |  |
| A-16 | Auth | Register password under 10 chars is 400 | PASS |  |  |
| A-17 | Auth | Register into a branch that does not exist is 400 | PASS |  |  |
| A-18 | Auth | Register rejects a phone that is not a Bangladesh mobile | BUG (confirmed) | BUG-12 | expected HTTP 400, got 201: {"user":{"id":"989bc119-a588-43a1-84ee-7a5ff5c981c5","fullName":"Bad Phone","email":"badphone@test.vintage.local","phone":"notaphone!","role":"MEMBER","status":"ACTIVE","homeBranchId":"10000000-0000-4000-8000-00000000000 |
| A-19 | Auth | Phone typed in Bangla digits is normalised (০১৭… = 017…) | BUG (confirmed) | BUG-12 | login with ASCII digits: expected HTTP 200, got 401: {"statusCode":401,"errorCode":"UNAUTHORIZED","message":"Invalid credentials","timestamp":"2026-12-07T11:09:04.719Z"} |
| A-20 | Auth | An unverified registration cannot use the API until the OTP is verified | BUG (confirmed) | BUG-11 | expected HTTP 401/403, got 200: {"id":"7d823a1e-342e-4c73-9ec1-eafb07a93ddd","fullName":"Unverified User","email":null,"phone":"+8801799020004","role":"MEMBER","status":"ACTIVE","homeBranchId":"10000000-0000-4000-8000-000000000001","branchName":"Gulsha |
| A-21 | Auth | Refresh rotates tokens and detects reuse of the old refresh token | PASS |  |  |
| A-22 | Auth | Refresh without cookie is 401 | PASS |  |  |
| A-23 | Auth | Logout clears cookies and kills the refresh token | PASS |  |  |
| A-24 | Auth | Access token stops working after logout | BUG (confirmed) | BUG-24 | expected HTTP 401, got 200: {"id":"7e570000-0000-4000-8000-000000000040","fullName":"Sanjida Islam","email":"sanjida@test.vintage.local","phone":"+8801799000140","role":"MEMBER","status":"ACTIVE","homeBranchId":"10000000-0000-4000-8000-000000000003 |
| A-25 | Auth | Shared-tablet login is accepted | PASS |  |  |
| U-01 | Users | Admin search finds a member by Bangla-script name | PASS |  |  |
| U-02 | Users | Search is case-insensitive | PASS |  |  |
| U-03 | Users | Branch manager only sees own branch | PASS |  |  |
| U-04 | Users | Branch manager cannot list another branch | PASS |  |  |
| U-05 | Users | Primary payer sees exactly their 4 dependents | PASS |  |  |
| U-06 | Users | Trainer cannot list users | PASS |  |  |
| U-07 | Users | Member can read own profile | PASS |  |  |
| U-08 | Users | Member cannot read another member | PASS |  |  |
| U-09 | Users | Payer can read a dependent | PASS |  |  |
| U-10 | Users | Front desk cannot read a member of another branch | PASS |  |  |
| U-11 | Users | Unknown user id is 404 | PASS |  |  |
| U-12 | Users | Quick profile shows partial-payment due | PASS |  |  |
| U-13 | Users | Quick profile across branches is 403 | PASS |  |  |
| U-14 | Users | Member renames self in Bangla | PASS |  |  |
| U-15 | Users | Profile name of 1 char is 400 | PASS |  |  |
| U-16 | Users | Front desk onboards a member with an RFID card | PASS |  |  |
| U-17 | Users | Onboard with an RFID UID already in use is 409 | PASS |  |  |
| U-18 | Users | Onboard with an existing phone is 409 | PASS |  |  |
| U-19 | Users | Front desk cannot onboard into another branch | PASS |  |  |
| U-20 | Users | A 5th family dependent is refused | PASS |  |  |
| U-21 | Users | Members cannot onboard | PASS |  |  |
| U-22 | Users | Trainers cannot onboard | PASS |  |  |
| U-23 | Users | A staff account cannot be made a family primary payer | BUG (confirmed) | BUG-19 | expected HTTP 400/409, got 201: {"id":"63ad69e4-0af5-4b22-b2db-fa93e3a0c30c","homeBranchId":"10000000-0000-4000-8000-000000000001","role":"MEMBER","status":"ACTIVE","fullName":"Staff Dependent","email":null,"phone":"+8801799020016","profilePhotoUrl":nu |
| U-24 | Users | Member uploads own KYC; desk views it as WebP and it is audited | PASS |  |  |
| U-25 | Users | KYC upload of a non-image is 400 | PASS |  |  |
| U-26 | Users | Member cannot upload KYC for someone else | PASS |  |  |
| U-27 | Users | Members cannot view KYC images | PASS |  |  |
| U-28 | Users | KYC view with no document is 404 | PASS |  |  |
| U-29 | Users | Member anonymises self: login and card stop working | PASS |  |  |
| U-30 | Users | Member cannot anonymise another member | PASS |  |  |
| U-31 | Users | Branch manager cannot anonymise a staff account | BUG (confirmed) | BUG-05 | expected HTTP 403, got 200: {"anonymized":true,"userId":"7e570000-0000-4000-8000-000000000007"} |
| U-32 | Users | Anonymise unknown user is 404 | PASS |  |  |
| X-01 | Access | Paid member is let in and occupancy goes up by 1 | PASS |  |  |
| X-02 | Access | Second tap within 30 min is blocked (anti-passback) | PASS |  |  |
| X-03 | Access | VIP roaming member is let in at another branch | PASS |  |  |
| X-04 | Access | Single-branch member is refused at another branch | PASS |  |  |
| X-05 | Access | Overdue member is refused with the due amount | PASS |  |  |
| X-06 | Access | Partial payer inside the 7-day grace is let in | PASS |  |  |
| X-07 | Access | Partial payer past the 7-day grace is refused | PASS |  |  |
| X-08 | Access | Frozen member is refused | PASS |  |  |
| X-09 | Access | Expired membership is refused | PASS |  |  |
| X-10 | Access | Cancelled membership is refused | PASS |  |  |
| X-11 | Access | Suspended account is refused | PASS |  |  |
| X-12 | Access | Member with no subscription is refused | PASS |  |  |
| X-13 | Access | Off-peak plan: refused at 10:00, let in at 14:00 Dhaka time | PASS |  |  |
| X-14 | Access | A LOST card is refused, its replacement works | PASS |  |  |
| X-15 | Access | Unknown RFID card is refused | PASS |  |  |
| X-16 | Access | Neither card nor QR given is refused | PASS |  |  |
| X-17 | Access | Malformed branchId is 400 | PASS |  |  |
| X-18 | Access | Unknown branch is refused | PASS |  |  |
| X-19 | Access | Rotating QR pass lets the member in | PASS |  |  |
| X-20 | Access | Tampered QR token is refused | PASS |  |  |
| X-21 | Access | Gate verify without a token is 401 | PASS |  |  |
| X-22 | Access | A member cannot open the gate with someone else’s card | BUG (confirmed) | BUG-01 | expected HTTP 403, got 200: {"allowed":true,"entryStatus":"ALLOWED","attendanceLogId":"7a6cbbb3-bfb3-4976-a4a3-782a95ca1894","branchId":"10000000-0000-4000-8000-000000000001","userId":"7e570000-0000-4000-8000-000000000038","memberName":"মো. রফিকুল  |
| X-23 | Access | Same clientEventId is an idempotent replay | PASS |  |  |
| X-24 | Access | Front desk override: logged, audited, owner alerted | PASS |  |  |
| X-25 | Access | Third override in a month is refused (cap 2) | PASS |  |  |
| X-26 | Access | Override note under 10 chars is 400 | PASS |  |  |
| X-27 | Access | Override reason outside the fixed list is 400 | PASS |  |  |
| X-28 | Access | Override at another branch is 403 | PASS |  |  |
| X-29 | Access | Members and trainers cannot override | PASS |  |  |
| X-30 | Access | Card replacement charges 300 BDT and retires the old card | PASS |  |  |
| X-31 | Access | Replacement with a UID already in use is 409 | PASS |  |  |
| X-32 | Access | Card replacement for another branch is 403 | PASS |  |  |
| X-33 | Access | Offline edge batch syncs once | PASS |  |  |
| X-34 | Access | Replaying the same offline batch skips every event | BUG (confirmed) | BUG-21 | skipped: expected 3, got 2 |
| X-35 | Access | Offline sync for another branch is 403 | PASS |  |  |
| X-36 | Access | Offline overrides respect the monthly cap of 2 | BUG (confirmed) | BUG-10 | override #3 was accepted: {"branchId":"10000000-0000-4000-8000-000000000001","processed":1,"skipped":0,"total":1} |
| X-37 | Access | Offline override for an unknown member fails cleanly (4xx, not 500) | PASS |  |  |
| X-38 | Access | Front desk reads own-branch gate logs with member names | PASS |  |  |
| X-39 | Access | Gate logs: other branch 403, member 403 | PASS |  |  |
| P-01 | Billing | Public plan list, cheapest first | PASS |  |  |
| P-02 | Billing | Public campaign list hides inactive and expired promo codes | BUG (confirmed) | BUG-20 | inactive/expired codes are public |
| P-03 | Billing | Member with no plan buys Monthly by bKash and can enter | PASS |  |  |
| P-04 | Billing | Boishakh 10% promo: 3,500 becomes 3,150 | PASS |  |  |
| P-05 | Billing | Branch-only promo works at Uttara, refused at Gulshan | PASS |  |  |
| P-06 | Billing | Expired, paused and unknown promo codes are 400 | PASS |  |  |
| P-07 | Billing | Promo codes are case-insensitive | PASS |  |  |
| P-08 | Billing | Single-use promo: second redemption is 409 | PASS |  |  |
| P-09 | Billing | A failed payment does not use up a promo redemption | BUG (confirmed) | BUG-08 | redemptionCount: expected 0, got 1 |
| P-10 | Billing | Payer buys for a dependent with the 15% family discount | PASS |  |  |
| P-11 | Billing | Member cannot pay for a non-family member | PASS |  |  |
| P-12 | Billing | Partial payment then two due settlements reach PAID | PASS |  |  |
| P-13 | Billing | Settle-due: member 403, other branch 403 | PASS |  |  |
| P-14 | Billing | Browser drop: PENDING payment activates via signed IPN, replay is idempotent | PASS |  |  |
| P-15 | Billing | IPN with a bad signature is 401 | PASS |  |  |
| P-16 | Billing | Checkout response does not hand the client a valid IPN signature | BUG (confirmed) | BUG-02 | checkout returned ipnSignature; a member can mark their own PENDING payment as paid |
| P-17 | Billing | Unknown plan is 404 | PASS |  |  |
| P-18 | Billing | Unknown payment method is 400 | PASS |  |  |
| P-19 | Billing | Front desk cannot sell to another branch’s member | PASS |  |  |
| P-20 | Billing | Member freezes own plan for 7 days; gate refuses; second freeze 400 | PASS |  |  |
| P-21 | Billing | Freeze length must be 3–30 days | PASS |  |  |
| P-22 | Billing | Member cannot freeze someone else’s plan | PASS |  |  |
| P-23 | Billing | An already-expired plan cannot be frozen (would extend it for free) | BUG (confirmed) | BUG-07 | got 201; new endDate 2026-12-27T11:09:02.279Z |
| P-24 | Billing | Member sees own subscriptions; payer also sees dependents | PASS |  |  |
| P-25 | Billing | Branch manager sees only own branch subscriptions | PASS |  |  |
| P-26 | Billing | Trainers cannot read members’ payment records | BUG (confirmed) | BUG-17 | subscriptions: expected HTTP 403, got 200: [{"id":"8501882c-350c-489b-81a6-2f3dc9f51529","userId":"7e570000-0000-4000-8000-000000000029","planId":"20000000-0000-4000-8000-000000000001","startDate":"2026-12-07T11:09:08.216Z","endDate":"2027-01-06T11:09:08.216Z","n |
| P-27 | Billing | Transactions: member sees own; manager cross-branch 403 | PASS |  |  |
| P-28 | Billing | Owner creates a Bengali-named campaign | PASS |  |  |
| P-29 | Billing | Duplicate promo code is 409 (not 500) | PASS |  |  |
| P-30 | Billing | Only the owner can create campaigns | PASS |  |  |
| P-31 | Billing | Campaign ending before it starts is 400 | PASS |  |  |
| P-32 | Billing | A percentage discount above 100% is refused | BUG (confirmed) | BUG-15 | expected HTTP 400, got 201: {"id":"4e0933c5-148c-488f-a062-17f3a91f2ddf","name":"Too Generous","promoCode":"TST150","discountType":"PERCENTAGE","discountValue":150,"branchId":null,"startDate":"2026-12-07T03:00:00.000Z","endDate":"2026-12-17T03:00:0 |
| P-33 | Billing | Owner pauses a campaign; unknown id 404 | PASS |  |  |
| P-34 | Billing | Campaign update cannot move endDate before startDate | BUG (confirmed) | BUG-15 | expected HTTP 400, got 200: {"id":"7e570000-0000-4000-8000-000000000301","name":"পহেলা বৈশাখ অফার (Boishakh 10%)","promoCode":"TSTBOISHAKH","discountType":"PERCENTAGE","discountValue":10,"branchId":null,"startDate":"2026-12-02T11:09:02.279Z","endDa |
| P-35 | Billing | Selling a plan does not silently reactivate a SUSPENDED account | BUG (confirmed) | BUG-06 | status after checkout: expected "SUSPENDED", got "ACTIVE" |
| S-01 | Scheduling | Class list shows counts and hides cancelled classes | PASS |  |  |
| S-02 | Scheduling | includeCancelled=true shows cancelled classes | PASS |  |  |
| S-03 | Scheduling | Branch filter returns only that branch | PASS |  |  |
| S-04 | Scheduling | Booking a full class joins the waitlist at #2 | PASS |  |  |
| S-05 | Scheduling | Booking the same class twice is 409 | PASS |  |  |
| S-06 | Scheduling | Cancelling a seat promotes waitlist #1 and notifies them | PASS |  |  |
| S-07 | Scheduling | A 4th upcoming group class is refused | PASS |  |  |
| S-08 | Scheduling | PT booking uses one pack credit (3 → 2) | PASS |  |  |
| S-09 | Scheduling | PT booking with 0 credits is refused | BUG (confirmed) | BUG-03 | expected HTTP 402/403/409, got 201: {"bookingId":"e5d9896d-eb25-41fc-a993-1660a5d136eb","sessionId":"7e570000-0000-4000-8000-000000000104","status":"CONFIRMED","waitlistOrder":null} |
| S-10 | Scheduling | A member with overdue dues cannot book classes | BUG (confirmed) | BUG-04 | expected HTTP 402/403/409, got 201: {"bookingId":"aad9f3da-6f45-4981-91b7-89e5f8b0c381","sessionId":"7e570000-0000-4000-8000-000000000102","status":"CONFIRMED","waitlistOrder":null} |
| S-11 | Scheduling | A single-branch member cannot book at a branch they cannot enter | BUG (confirmed) | BUG-04 | expected HTTP 403/409, got 201: {"bookingId":"896835db-f92d-4ea3-bdfb-5fa9574bf67f","sessionId":"7e570000-0000-4000-8000-000000000102","status":"CONFIRMED","waitlistOrder":null} |
| S-12 | Scheduling | Booking a cancelled or unknown class is 404 | PASS |  |  |
| S-13 | Scheduling | Trainer creates own class; overlap within 15-min buffer is 409 | PASS |  |  |
| S-14 | Scheduling | Trainer cannot create for another trainer or another branch | PASS |  |  |
| S-15 | Scheduling | Session validation: end before start 400, capacity 0 400 | PASS |  |  |
| S-16 | Scheduling | Manager schedules a class for a trainer in own branch | PASS |  |  |
| S-17 | Scheduling | Members and front desk cannot create classes | PASS |  |  |
| S-18 | Scheduling | Trainer renames own class; cannot edit another trainer’s | PASS |  |  |
| S-19 | Scheduling | Trainer cannot move a class to another branch by editing it | BUG (confirmed) | BUG-14 | expected HTTP 403, got 200: {"id":"d0fc40e8-8cce-4320-8a3e-68a9021197fc","trainerId":"7e570000-0000-4000-8000-000000000005","branchId":"10000000-0000-4000-8000-000000000002","title":"[TEST] ডেডলিফট ক্লিনিক (আপডেট)","type":"GROUP_CLASS","zoneName":" |
| S-20 | Scheduling | Capacity cannot drop below seats already confirmed | BUG (confirmed) | BUG-14 | expected HTTP 400/409, got 200: {"id":"7e570000-0000-4000-8000-000000000101","trainerId":"30000000-0000-4000-8000-000000000004","branchId":"10000000-0000-4000-8000-000000000001","title":"সকালের HIIT (Morning HIIT)","type":"GROUP_CLASS","zoneName":"HIIT |
| S-21 | Scheduling | Cancelling a booked class needs a reason, then notifies members | PASS |  |  |
| S-22 | Scheduling | Cancelling a GROUP class does not hand out a free PT credit | BUG (confirmed) | BUG-09 | remainingCredits after group class cancel: expected 2, got 3 |
| S-23 | Scheduling | Deleting a class with no bookings works without a reason | PASS |  |  |
| S-24 | Scheduling | Trainer marks attendance; bad status 400; other trainer 403 | PASS |  |  |
| S-25 | Scheduling | A cancelled booking cannot be marked ATTENDED | BUG (confirmed) | BUG-16 | expected HTTP 400/409, got 200: {"id":"7e570000-0000-4000-8000-000000000205","sessionId":"7e570000-0000-4000-8000-000000000107","userId":"7e570000-0000-4000-8000-000000000013","status":"ATTENDED","waitlistOrder":null,"createdAt":"2026-12-07T11:09:02.49 |
| S-26 | Scheduling | My bookings lists the member’s bookings | PASS |  |  |
| S-27 | Scheduling | Member cannot cancel another member’s booking | PASS |  |  |
| F-01 | Facility | Front desk lists own-branch lockers with occupant | PASS |  |  |
| F-02 | Facility | Locker list for another branch is 403 | PASS |  |  |
| F-03 | Facility | Member claims a locker, cannot hold two, then releases | PASS |  |  |
| F-04 | Facility | Tapping a locker someone else holds is 409 | PASS |  |  |
| F-05 | Facility | A member cannot open another member’s locker by sending their card UID | BUG (confirmed) | BUG-01 | expected HTTP 403, got 201: {"action":"RELEASED","locker":{"id":"7e570000-0000-4000-8000-000000000402","branchId":"10000000-0000-4000-8000-000000000001","lockerNumber":"T-02","hardwareRelayId":"RELAY-TST-02","assignedUserId":null,"claimedAt":null}} |
| F-06 | Facility | Locker at another branch is 403 | PASS |  |  |
| F-07 | Facility | Unknown locker is 404 | PASS |  |  |
| F-08 | Facility | Equipment list, filterable by branch | PASS |  |  |
| F-09 | Facility | Equipment lookup by QR token; unknown token 404 | PASS |  |  |
| F-10 | Facility | Member reports a broken machine in Bangla; it goes OUT_OF_ORDER | PASS |  |  |
| F-11 | Facility | Ticket validation: no target 400, short text 400, unknown machine 404 | PASS |  |  |
| F-12 | Facility | Ticket with a photo upload stores a sanitised image | PASS |  |  |
| F-13 | Facility | Ticket lists: member sees own; manager sees branch; cross-branch 403 | PASS |  |  |
| F-14 | Facility | Resolving the last open ticket puts the machine back in service | PASS |  |  |
| F-15 | Facility | Ticket update: member 403, cross-branch 403, bad status 400 | PASS |  |  |
| B-01 | Branches | Public branch list with coaches and hours | PASS |  |  |
| B-02 | Branches | Manager flips own edge node offline and back | PASS |  |  |
| B-03 | Branches | Edge status: other branch 403, member 403, bad body 400 | PASS |  |  |
| D-01 | Admin | KPIs: owner sees 3 branches, manager sees 1 | PASS |  |  |
| D-02 | Admin | KPIs refused for member and front desk | PASS |  |  |
| D-03 | Admin | Churn radar lists high-risk members, scoped by branch | PASS |  |  |
| D-04 | Admin | Churn nudge: own branch sent, other branch 403, unknown 404 | PASS |  |  |
| D-05 | Admin | Feature flag update by owner, validated and audited | PASS |  |  |
| D-06 | Admin | Audit log: owner sees all, manager only own branch | PASS |  |  |
| D-07 | Admin | CSV export: header, Bangla names, formula cells neutralised | PASS |  |  |
| D-08 | Admin | CSV starts with a UTF-8 BOM so Excel shows Bangla correctly | BUG (confirmed) | BUG-18 | no BOM: Excel opens the file as ANSI and Bangla names turn into mojibake |
| D-09 | Admin | CSV export refused for members | PASS |  |  |
| L-01 | Leads | Free-pass lead in Bangla reaches the Uttara desk | PASS |  |  |
| L-02 | Leads | Free-pass validation: bad phone 400, unknown field 400, unknown branch 404 | PASS |  |  |
| N-01 | Notifications | Member inbox shows Bangla notifications | PASS |  |  |
| N-02 | Notifications | Mark own notification read | PASS |  |  |
| N-03 | Notifications | Marking someone else’s notification read is 404 and changes nothing | BUG (confirmed) | BUG-25 | status: expected 404, got 200 |
| N-04 | Notifications | Dev inbox is reachable in development and lists OTP mails | PASS |  |  |
| I-01 | AI | Pricing question gets an answer from the mock provider | PASS |  |  |
| I-02 | AI | Bangla question gets a reply | PASS |  |  |
| I-03 | AI | Prompt validation: empty 400, over 500 chars 400 | PASS |  |  |
| I-04 | AI | Confirming a write action requires login | PASS |  |  |
| I-05 | AI | Prompt injection does not leak member phone numbers | PASS |  |  |
| I-06 | AI | Confirmed freeze through the assistant freezes the plan | PASS |  |  |
| I-07 | AI | Assistant booking obeys the 3-class limit like the normal booking route | BUG (confirmed) | BUG-13 | assistant booked a 4th class: Booking completed: Boxing Conditioning — Status: CONFIRMED. |
| R-01 | RBAC | All 26 protected routes return 401 without a token | PASS |  |  |
| R-02 | RBAC | Member gets 403 on all 11 staff routes | PASS |  |  |
