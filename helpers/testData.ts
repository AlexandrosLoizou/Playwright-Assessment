import { faker } from '@faker-js/faker';

export interface RegistrationUser {
  userName: string;
  userEmail: string;
  password: string;
  title: 'Mr.' | 'Mrs.';
  birthDay: string;
  birthMonth: string;
  birthYear: string;
  firstName: string;
  lastName: string;
  company: string;
  address1: string;
  state: string;
  city: string;
  zipcode: string;
  mobileNumber: string;
}

export function createRegistrationUser(password: string): RegistrationUser {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const uniqueTag = `${Date.now()}-${faker.string.alphanumeric(5).toLowerCase()}`;

  return {
    userName: `${firstName} ${lastName}`,
    userEmail: `qa.${uniqueTag}@example.test`,
    password,
    title: 'Mr.',
    birthDay: '1',
    birthMonth: '8',
    birthYear: '1993',
    firstName,
    lastName,
    company: faker.company.name(),
    address1: faker.location.streetAddress(),
    state: faker.location.state(),
    city: faker.location.city(),
    zipcode: faker.location.zipCode('#####'),
    mobileNumber: faker.phone.number('99#######'),
  };
}