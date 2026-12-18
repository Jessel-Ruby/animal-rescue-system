# Step 5 – Seed Data Cleanup and Documentation Test Report

## 1. Objective

To verify the sample seed data, remove duplicate records introduced by repeated seed execution, and update the database documentation.

## 2. Seed Data Cleanup

The seed script `supabase/seed_new.sql` was executed more than once, which resulted in duplicate sample records.

The following cleanup was performed:

| Table | Records retained | Duplicate records removed |
|---|---:|---:|
| messages | 2 | 2 |
| signup_requests | 2 | 2 |
| sponsorships | 3 | 3 |

After cleanup, the remaining records were checked.

## 3. Seed Data Verification

### 3.1 Vaccination Records

Five vaccination records were found.

| Vaccination ID | Animal ID | Date Given | Next Due Date |
|---|---:|---|---|
| 1 | 1 | 2026-11-21 | 2027-11-21 |
| 2 | 2 | 2026-08-18 | 2026-11-16 |
| 3 | 3 | 2025-11-11 | 2026-11-11 |
| 4 | 4 | 2025-12-19 | 2026-12-19 |
| 5 | 5 | 2026-10-17 | 2027-10-17 |

All five records were returned by the verification query. Records 2 and 3 have past due dates as of 2026-12-16.

### 3.2 Rescue Requests

The two checked rescue requests were present.

| Request ID | Reporter ID | Status | Urgency |
|---|---:|---|---|
| 5 | 5 | verified | high |
| 6 | 1 | verified | medium |

### 3.3 Sponsorship Records

Three sponsorship records were retained after duplicate cleanup.

### 3.4 Signup Requests and Messages

Two records were retained in each table after duplicate cleanup.

## 4. Documentation Updated

The following documentation files were updated:

- `docs/database-integration.md`
- `docs/data-dictionary.md`
- `docs/relational-schema.md`
- `docs/normalisation.md`

The documentation covers the database tables, relationships, new features, and integration details.

## 5. Conclusion

The duplicate sample records were cleaned up, and the remaining vaccination records, selected rescue requests, sponsorship records, signup requests, and messages were checked.

The documentation updates for Step 5 were completed.

**Step 5 status: Completed.**

## 6. Member 2 Remaining Verification Status

The implementation and static documentation checks are complete. Live SQL execution and authenticated role testing remain NOT RUN because this workspace does not establish a safe Supabase test target or credentials.