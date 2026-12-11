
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

## 2. Public Access

Users who are not logged in can:

- Submit rescue requests using `submit_rescue_request`.
- Check request status using `get_request_status`.
- Submit adoption requests using `submit_adoption_request`.
- Read available animals through `v_available_animals`.
- Upload images to the `rescue-photos` storage bucket.

Public users must not directly insert, update or delete records in the database tables.

## 3. Staff Access

Authenticated staff can:

- Read and write records in all 13 database tables.
- Read all four database views.
- Place animals in foster homes.
- End foster placements.
- Approve adoption requests.

Staff-only database functions must be called only from authenticated staff pages.

## 4. RPC Function Calls

Use the following Supabase RPC function names and parameter names exactly.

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
```

## 5. Important Database Rules

- Do not manually insert or update `next_due_date`. The database trigger calculates it.
- Do not manually update `foster_home.current_count`. The database trigger maintains it.
- Use the staff functions for foster placement and adoption approval.
- Check the animal's current status before displaying available actions.
- Always display meaningful database error messages to the user.

## 6. Common Errors and Solutions

| Error | Possible cause | Recommended action |
|---|---|---|
| new row violates row-level security policy | User is not authenticated or policy does not permit the action | Check the login session and access policy |
| Empty list without an error | RLS is filtering the records | Check authentication and query permissions |
| permission denied for function | A public user is calling a staff-only function | Use the function only from an authenticated staff page |
| Could not find the function in the schema cache | Incorrect function name or parameter names | Match the RPC function signature exactly |
| violates check constraint | Invalid status, urgency or other restricted value | Use the allowed values listed above |
| violates foreign key constraint | Referenced record does not exist | Verify the selected animal, vet, vaccine or other ID |
| duplicate key value violates unique constraint | A record already exists with the same unique value | Check existing records before inserting |

## 7. Important Notes

- Use the database as the single source of truth.
- Do not hardcode animal, foster home, adopter or request records in the frontend.
- Use database views for the corresponding summary and reporting pages.
- Do not expose the Supabase service-role key in frontend code.
- Use the Supabase anonymous key for public frontend operations and authenticated sessions for staff operations.

## 8. Known Prototype Limitation

The current request-status function uses sequential request IDs. This means request IDs may be guessed.

A future improvement would be to introduce randomly generated tracking codes and limit the information returned by the public status-checking function.
