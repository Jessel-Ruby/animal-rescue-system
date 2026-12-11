DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'foster_home',
    'employee',
    'vet',
    'reporter',
    'rescue_requests',
    'animals',
    'medical_records',
    'vaccine',
    'vaccination_records',
    'foster_history',
    'adopter',
    'adoption_requests',
    'adoption'
  ]
  LOOP
    EXECUTE format(
      'ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t
    );

    EXECUTE format(
      'CREATE POLICY staff_all ON %I
       FOR ALL TO authenticated
       USING (true) WITH CHECK (true)', t
    );
  END LOOP;
END $$;

GRANT SELECT ON v_available_animals TO anon, authenticated;

GRANT SELECT ON v_vaccinations_due,
                v_foster_occupancy,
                v_animal_summary
TO authenticated;