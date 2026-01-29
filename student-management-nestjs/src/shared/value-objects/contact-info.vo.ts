import { ValidationException } from '../exceptions';

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export class ContactInfo {
  constructor(
    public readonly email: string,
    public readonly phone: string,
    public readonly address?: Address,
  ) {
    this.validate();
  }

  private validate(): void {
    if (!this.email || !this.isValidEmail(this.email)) {
      throw new ValidationException(
        'Invalid email format',
        'email',
        this.email,
      );
    }

    if (!this.phone || !this.isValidPhone(this.phone)) {
      throw new ValidationException(
        'Invalid phone number format',
        'phone',
        this.phone,
      );
    }

    if (this.address) {
      this.validateAddress(this.address);
    }
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidPhone(phone: string): boolean {
    // Vietnamese phone number format: +84, 84, or 0 followed by 9-10 digits
    const phoneRegex = /^(\+84|84|0)[3|5|7|8|9][0-9]{8}$/;
    return phoneRegex.test(phone.replace(/\s|-/g, ''));
  }

  private validateAddress(address: Address): void {
    if (!address.street || address.street.trim().length < 5) {
      throw new ValidationException(
        'Street address must be at least 5 characters',
        'address.street',
        address.street,
      );
    }

    if (!address.city || address.city.trim().length < 2) {
      throw new ValidationException(
        'City must be at least 2 characters',
        'address.city',
        address.city,
      );
    }

    if (!address.state || address.state.trim().length < 2) {
      throw new ValidationException(
        'State must be at least 2 characters',
        'address.state',
        address.state,
      );
    }

    if (!address.zipCode || address.zipCode.trim().length < 3) {
      throw new ValidationException(
        'Zip code must be at least 3 characters',
        'address.zipCode',
        address.zipCode,
      );
    }

    if (!address.country || address.country.trim().length < 2) {
      throw new ValidationException(
        'Country must be at least 2 characters',
        'address.country',
        address.country,
      );
    }
  }

  updateEmail(newEmail: string): ContactInfo {
    return new ContactInfo(newEmail, this.phone, this.address);
  }

  updatePhone(newPhone: string): ContactInfo {
    return new ContactInfo(this.email, newPhone, this.address);
  }

  updateAddress(newAddress: Address): ContactInfo {
    return new ContactInfo(this.email, this.phone, newAddress);
  }

  equals(other: ContactInfo): boolean {
    return (
      this.email === other.email &&
      this.phone === other.phone &&
      JSON.stringify(this.address) === JSON.stringify(other.address)
    );
  }
}