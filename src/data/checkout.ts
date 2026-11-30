export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const buildCustomer = (overrides: Partial<Customer> = {}): Customer => ({
  firstName: 'Jane',
  lastName: `Tester${Date.now().toString().slice(-5)}`,
  postalCode: 'D02 XY45',
  ...overrides,
});

export const TAX_RATE = 0.08;
