# Database Integration Contract

This document defines how the frontend and backend team members should interact with the Supabase database.

## 1. Exact Status Values

Use these values exactly as written. Do not change their spelling or capitalisation.

| Table | Column | Allowed values |
|---|---|---|
| rescue_requests | status | pending, verified, rejected, rescued |
| rescue_requests | urgency | low, medium, high, critical |
| animals | current_status | under_treatment, in_foster, available, adopted, deceased |
| adoption_requests | status | pending, approved, rejected |
| animals | sex | M, F, U |
| signup_requests | kind | volunteer, foster_parent |
| signup_requests | status | pending, contacted, approved, rejected |
| sponsorships | frequency | one_time, monthly |
| sponsorships | status | pledged, confirmed, cancelled |

## 2. Public Access

Users who are not logged in can:

- Submit rescue requests using `submit_rescue_request`.
- Check rescue request status using `get_request_status`.
- Submit adoption requests using `submit_adoption_request`.
- Submit volunteer or foster-parent enquiries using `submit_signup`.
- Submit sponsorship pledges using `submit_sponsorship`.
- Read available animals through `v_available_animals`.
- Read alumni information through `v_alumni`.
- Read sponsorable animals through `v_sponsorable_animals`.
- Read public dashboard statistics using `get_public_stats`.
- Check adoption request status using `get_adoption_status`.
- Upload images to the `rescue-photos` storage bucket.

Public users must not directly insert, update or delete records in database tables. Public submissions must use the approved RPC functions.

## 3. Staff and Foster Access

### Authenticated staff

Staff roles are:

- `admin`
- `staff`
- `volunteer`

Authenticated staff can perform authorised management operations, including:

- Read and manage records permitted by staff RLS policies.
- Read staff reporting information, including `v_followups_due`.
- Verify rescue requests and register animals.
- Manage medical and vaccination records.
- Place animals in foster homes and end foster placements.
- Review and approve adoption requests.
- Manage signup requests and sponsorship records.
- Send messages to foster homes and mark messages as read.

Staff-only database functions must be called only from authenticated staff pages.

### Foster users

The `foster` role is separate from the staff roles.

Foster users have restricted access based on their assigned `employee.foster_id`. They can access permitted foster-home information and messages according to the database RLS policies.

Foster users must not be treated as administrators or ordinary staff. They cannot use staff-only operations such as placing animals or sending messages through the staff RPC.

## 4. RPC Function Calls

Use the following Supabase RPC function names and parameter names exactly.

### Public RPC functions

```javascript
// Submit a rescue request
supabase.rpc('submit_rescue_request', {
  p_name,
  p_phone,
  p_photo_url,
  p_location,
  p_urgency
});

// Check rescue request status
supabase.rpc('get_request_status', {
  p_request_id
});

// Submit an adoption request
supabase.rpc('submit_adoption_request', {
  p_name,
  p_phone,
  p_animal_id
});

// Submit a volunteer or foster-parent enquiry
supabase.rpc('submit_signup', {
  p_kind,
  p_name,
  p_phone,
  p_email,
  p_message
});

// Submit a sponsorship pledge
supabase.rpc('submit_sponsorship', {
  p_animal_id,
  p_name,
  p_phone,
  p_amount,
  p_frequency
});

// Get public dashboard statistics
supabase.rpc('get_public_stats');

// Check adoption request status
supabase.rpc('get_adoption_status', {
  p_adoption_req_id
});
```

### Staff RPC functions

```javascript
// Register an animal from a rescue request
supabase.rpc('register_animal', {
  p_request_id,
  p_name,
  p_sex,
  p_species,
  p_breed
});

// Place an animal in a foster home
supabase.rpc('place_animal', {
  p_animal_id,
  p_foster_id,
  p_start_date
});

// End a foster placement
supabase.rpc('end_placement', {
  p_placement_id,
  p_end_date
});

// Approve an adoption request
supabase.rpc('approve_adoption', {
  p_adoption_req_id
});

// Send a message to another foster home
supabase.rpc('send_message', {
  p_to_foster_id,
  p_body,
  p_animal_id
});

// Mark messages from another foster home as read
supabase.rpc('mark_read', {
  p_other_foster_id
});
```

Staff RPC functions must be called using an authenticated staff session. Foster users must not call staff-only functions.

## 5. Important Database Rules

- Do not manually insert or update `next_due_date`. The database trigger calculates it.
- Do not manually update `foster_home.current_count`. The database trigger maintains it.
- Use the approved database functions for foster placement, ending placements and adoption approval.
- Use the correct role and authenticated session when accessing restricted operations.
- Check the animal's current status before displaying available actions.
- Use the database views for public and staff reporting instead of exposing underlying tables.
- The `messages` table uses foster-home IDs for `from_foster_id` and `to_foster_id`; `sent_by` stores the employee ID.
- Always display meaningful database error messages to the user.

## 6. Common Errors and Solutions

| Error | Possible cause | Recommended action |
|---|---|---|
| new row violates row-level security policy | User is not authenticated or policy does not permit the action | Check the login session and access policy |
| Empty list without an error | RLS is filtering the records | Check authentication and query permissions |
| permission denied for function | A public or foster user is calling a staff-only function | Check the user's role and use the function only from an authorised page |
| Could not find the function in the schema cache | Incorrect function name or parameter names | Match the RPC function signature exactly |
| violates check constraint | Invalid status, urgency or other restricted value | Use the allowed values listed above |
| violates foreign key constraint | Referenced record does not exist | Verify the selected animal, vet, vaccine or other ID |
| duplicate key value violates unique constraint | A record already exists with the same unique value | Check existing records before inserting |

## 7. Important Notes

- Use the database as the single source of truth.
- Do not hardcode animal, foster home, adopter, signup or sponsorship records in the frontend.
- Use database views for the corresponding public and staff summary pages.
- Do not expose the Supabase service-role key in frontend code.
- Use the Supabase anonymous key for public frontend operations and authenticated sessions for staff operations.
- The system currently contains 16 tables: the original 13 core tables and the three additional tables `signup_requests`, `sponsorships` and `messages`.
- The `adoption.alumni_consent` column records whether an adopted animal can be displayed in the public alumni section.

## 9. SQL Execution Order

Run scripts in this order on a database created from `schema.sql`:

1. `supabase/schema.sql`
2. `supabase/seed.sql`
3. `supabase/views_triggers.sql`
4. `supabase/functions_public.sql`
5. `supabase/functions_staff.sql`
6. `supabase/rls.sql`
7. `supabase/storage.sql`
8. `supabase/hardening.sql`
9. `supabase/new_features.sql`
10. `supabase/seed_new.sql`

Dependencies:

- `views_triggers.sql` requires the core tables.
- `hardening.sql` requires `is_staff()` and must run after `rls.sql`.
- `new_features.sql` requires `hardening.sql` and the existing core tables.
- `seed_new.sql` requires `new_features.sql`.
- `functions_staff.sql` and `hardening.sql` both define the staff functions; after either script runs, the most recently executed definition must be the intended implementation.

Do not rerun `schema.sql` against data you need to preserve. It drops and recreates the core tables.

## 10. Database Testing Record

| Area | Status | Evidence |
|---|---|---|
| Static SQL review | Implemented | SQL files inspected for signatures, constraints, policies, grants and duplicate definitions |
| Local live SQL execution | NOT RUN | No safe local PostgreSQL/Supabase test target was established |
| Public RPC tests | NOT RUN | Supabase credentials and a safe test environment were not available |
| Staff/admin role tests | NOT RUN | No authenticated test employee sessions were available |
| Volunteer restriction tests | NOT RUN | No authenticated test sessions were available |
| Foster isolation and inbox tests | NOT RUN | No authenticated test sessions were available |
| 15 showcase queries | Implemented | `supabase/showcase_queries.sql` contains the demonstration queries |
| EXPLAIN ANALYZE | NOT RUN | No safe live sample database was available |

## 8. Known Prototype Limitation

The current rescue request status function uses sequential request IDs. This means request IDs may be guessed.

A future improvement would be to introduce randomly generated tracking codes and limit the information returned by the public status-checking function.