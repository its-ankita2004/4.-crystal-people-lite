
-- ==========================================
-- CRYSTAL PEOPLE LITE
-- DATABASE SCHEMA
-- ==========================================

-- 1. EMPLOYEES TABLE

CREATE TABLE IF NOT EXISTS public.employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    employee_code VARCHAR(20) UNIQUE NOT NULL,

    full_name VARCHAR(100) NOT NULL,

    email VARCHAR(150) UNIQUE NOT NULL,

    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- 2. MONTHLY REVIEWS TABLE

CREATE TABLE IF NOT EXISTS public.monthly_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    employee_id UUID NOT NULL
        REFERENCES public.employees(id)
        ON DELETE CASCADE,

    review_month DATE NOT NULL,

    output_quality SMALLINT NOT NULL
        CHECK (output_quality BETWEEN 1 AND 5),

    attendance SMALLINT NOT NULL
        CHECK (attendance BETWEEN 1 AND 5),

    teamwork SMALLINT NOT NULL
        CHECK (teamwork BETWEEN 1 AND 5),

    comment TEXT NOT NULL
        CHECK (
            char_length(trim(comment)) BETWEEN 1 AND 1000
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT one_review_per_employee_per_month
        UNIQUE (employee_id, review_month),

    CONSTRAINT review_month_must_be_first_day
        CHECK (EXTRACT(DAY FROM review_month) = 1)
);


-- 3. ENABLE ROW LEVEL SECURITY

ALTER TABLE public.employees
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.monthly_reviews
ENABLE ROW LEVEL SECURITY;


-- 4. GRANT DATABASE ACCESS TO OUR SERVER ROLE ONLY

GRANT USAGE ON SCHEMA public TO service_role;

GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.employees, public.monthly_reviews
TO service_role;


-- 5. INSERT 20 DEMO EMPLOYEES

INSERT INTO public.employees
    (employee_code, full_name, email)
VALUES
    ('EMP01', 'Employee 01', 'employee01@crystalpeople.com'),
    ('EMP02', 'Employee 02', 'employee02@crystalpeople.com'),
    ('EMP03', 'Employee 03', 'employee03@crystalpeople.com'),
    ('EMP04', 'Employee 04', 'employee04@crystalpeople.com'),
    ('EMP05', 'Employee 05', 'employee05@crystalpeople.com'),
    ('EMP06', 'Employee 06', 'employee06@crystalpeople.com'),
    ('EMP07', 'Employee 07', 'employee07@crystalpeople.com'),
    ('EMP08', 'Employee 08', 'employee08@crystalpeople.com'),
    ('EMP09', 'Employee 09', 'employee09@crystalpeople.com'),
    ('EMP10', 'Employee 10', 'employee10@crystalpeople.com'),
    ('EMP11', 'Employee 11', 'employee11@crystalpeople.com'),
    ('EMP12', 'Employee 12', 'employee12@crystalpeople.com'),
    ('EMP13', 'Employee 13', 'employee13@crystalpeople.com'),
    ('EMP14', 'Employee 14', 'employee14@crystalpeople.com'),
    ('EMP15', 'Employee 15', 'employee15@crystalpeople.com'),
    ('EMP16', 'Employee 16', 'employee16@crystalpeople.com'),
    ('EMP17', 'Employee 17', 'employee17@crystalpeople.com'),
    ('EMP18', 'Employee 18', 'employee18@crystalpeople.com'),
    ('EMP19', 'Employee 19', 'employee19@crystalpeople.com'),
    ('EMP20', 'Employee 20', 'employee20@crystalpeople.com')

ON CONFLICT (employee_code)
DO UPDATE SET
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email;
