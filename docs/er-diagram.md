# Entity Relationship Diagram

```mermaid
erDiagram
  FOSTER_HOME ||--o{ EMPLOYEE : employs
  FOSTER_HOME ||--o{ FOSTER_HISTORY : has
  EMPLOYEE ||--o{ RESCUE_REQUESTS : verifies
  EMPLOYEE ||--o{ ADOPTION_REQUESTS : reviews
  REPORTER ||--o{ RESCUE_REQUESTS : reports
  RESCUE_REQUESTS ||--o| ANIMALS : registers
  ANIMALS ||--o{ MEDICAL_RECORDS : has
  VET ||--o{ MEDICAL_RECORDS : provides
  ANIMALS ||--o{ VACCINATION_RECORDS : receives
  VACCINE ||--o{ VACCINATION_RECORDS : defines
  ANIMALS ||--o{ FOSTER_HISTORY : placed_in
  ANIMALS ||--o{ ADOPTION_REQUESTS : receives
  ADOPTER ||--o{ ADOPTION_REQUESTS : submits
  ADOPTION_REQUESTS ||--o| ADOPTION : completes
  ANIMALS ||--o{ SPONSORSHIPS : receives
  EMPLOYEE ||--o{ SPONSORSHIPS : confirms
  EMPLOYEE ||--o{ SIGNUP_REQUESTS : reviews
  FOSTER_HOME ||--o{ MESSAGES : sends
  FOSTER_HOME ||--o{ MESSAGES : receives
  EMPLOYEE ||--o{ MESSAGES : sends
  ANIMALS o|--o{ MESSAGES : tagged_by
```
