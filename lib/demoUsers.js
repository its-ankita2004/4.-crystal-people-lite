
const manager = {
  id: "MAN001",
  name: "Demo Manager",
  email: "manager@crystalpeople.com",
  password: "Manager@123",
  role: "manager"
};

// Generate 20 demo employee accounts
const employees = Array.from({ length: 20 }, (_, index) => {

  const number = String(index + 1).padStart(2, "0");

  return {
    id: `EMP${number}`,
    name: `Employee ${number}`,
    email: `employee${number}@crystalpeople.com`,
    password: "Employee@123",
    role: "employee"
  };

});

// Combine manager and employee accounts
export const DEMO_USERS = [
  manager,
  ...employees
];
