DROP TABLE IF EXISTS adoption, adoption_requests, adopter, foster_history,
 vaccination_records, vaccine, medical_records, animals, rescue_requests,
 reporter, vet, employee, foster_home CASCADE;

CREATE TABLE foster_home (
  foster_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  max_capacity INT NOT NULL CHECK (max_capacity > 0),
  current_count INT NOT NULL DEFAULT 0,
  CHECK (current_count BETWEEN 0 AND max_capacity)
);

CREATE TABLE employee (
  emp_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  foster_id INT REFERENCES foster_home(foster_id) ON DELETE SET NULL,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin','staff','volunteer')),
  email VARCHAR(120) UNIQUE
);

CREATE TABLE vet (
  vet_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  vet_name VARCHAR(100) NOT NULL,
  vet_phone_no VARCHAR(15)
);

CREATE TABLE reporter (
  reporter_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100),
  phone VARCHAR(15) NOT NULL UNIQUE
);

CREATE TABLE rescue_requests (
  request_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  reporter_id INT REFERENCES reporter(reporter_id) ON DELETE SET NULL,
  verified_by INT REFERENCES employee(emp_id) ON DELETE SET NULL,
  photo_url TEXT NOT NULL,
  location VARCHAR(200) NOT NULL,
  urgency VARCHAR(10) NOT NULL CHECK (urgency IN ('low','medium','high','critical')),
  status VARCHAR(15) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','verified','rejected','rescued')),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE animals (
  animal_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  request_id INT UNIQUE REFERENCES rescue_requests(request_id) ON DELETE SET NULL,
  name VARCHAR(50),
  sex CHAR(1) CHECK (sex IN ('M','F','U')),
  species VARCHAR(30) NOT NULL,
  breed VARCHAR(50),
  rescue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  current_status VARCHAR(20) NOT NULL DEFAULT 'under_treatment'
    CHECK (current_status IN ('under_treatment','in_foster','available','adopted','deceased')),
  photo_url TEXT
);

CREATE TABLE medical_records (
  record_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  animal_id INT NOT NULL REFERENCES animals(animal_id) ON DELETE CASCADE,
  vet_id INT REFERENCES vet(vet_id) ON DELETE SET NULL,
  record_date DATE NOT NULL DEFAULT CURRENT_DATE,
  diagnosis TEXT NOT NULL,
  treatment TEXT
);

CREATE TABLE vaccine (
  vaccine_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  vaccine_name VARCHAR(60) NOT NULL UNIQUE,
  interval_days INT NOT NULL CHECK (interval_days > 0)
);

CREATE TABLE vaccination_records (
  vaccination_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  animal_id INT NOT NULL REFERENCES animals(animal_id) ON DELETE CASCADE,
  vaccine_id INT NOT NULL REFERENCES vaccine(vaccine_id) ON DELETE RESTRICT,
  date_given DATE NOT NULL,
  next_due_date DATE,
  CHECK (next_due_date IS NULL OR next_due_date > date_given)
);

CREATE TABLE foster_history (
  placement_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  animal_id INT NOT NULL REFERENCES animals(animal_id) ON DELETE CASCADE,
  foster_id INT NOT NULL REFERENCES foster_home(foster_id) ON DELETE RESTRICT,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE,
  CHECK (end_date IS NULL OR end_date >= start_date)
);
CREATE UNIQUE INDEX one_open_placement ON foster_history(animal_id) WHERE end_date IS NULL;

CREATE TABLE adopter (
  adopter_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(15) NOT NULL UNIQUE
);

CREATE TABLE adoption_requests (
  adoption_req_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  adopter_id INT NOT NULL REFERENCES adopter(adopter_id) ON DELETE CASCADE,
  animal_id INT NOT NULL REFERENCES animals(animal_id) ON DELETE CASCADE,
  reviewed_by INT REFERENCES employee(emp_id) ON DELETE SET NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected')),
  UNIQUE (adopter_id, animal_id)
);

CREATE TABLE adoption (
  adoption_id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  adoption_req_id INT NOT NULL UNIQUE REFERENCES adoption_requests(adoption_req_id) ON DELETE RESTRICT,
  adoption_date DATE NOT NULL DEFAULT CURRENT_DATE,
  follow_up_date DATE,
  CHECK (follow_up_date IS NULL OR follow_up_date >= adoption_date)
);

CREATE INDEX idx_med_animal ON medical_records(animal_id);
CREATE INDEX idx_vacc_animal ON vaccination_records(animal_id);
CREATE INDEX idx_vacc_due ON vaccination_records(next_due_date);
CREATE INDEX idx_fh_animal ON foster_history(animal_id);
CREATE INDEX idx_animal_stat ON animals(current_status);