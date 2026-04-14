import { Injectable } from '@angular/core';
import { AbstractControl, ValidatorFn } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class ValidatorService {

  constructor() { }

  // Custom validator for Aadhar number
  static aadharValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      const aadharPattern = /^\d{4}\s\d{4}\s\d{4}$/;
      if (control.value && !aadharPattern.test(control.value)) {
        return { invalidAadhar: true };
      }
      return null;
    };
  }

  // Function to mask the Aadhar number
  maskAadharNumber(input: string): string {
    if (!input) return '';
    const visiblePart = input.slice(0, -1); // All but the last character
    const maskedPart = 'X'.repeat(input.length - 1); // Masked characters
    return visiblePart + maskedPart.slice(-1); // Show the last character momentarily
  }
}
