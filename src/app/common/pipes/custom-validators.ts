import { AbstractControl, ValidatorFn } from '@angular/forms';

export function emailDomainValidator(allowedDomainsString: string): ValidatorFn {
  const allowedDomains = allowedDomainsString.split(',').map(domain => domain.trim());

  return (control: AbstractControl): { [key: string]: any } | null => {
    const email = control.value;
    if (!email) {
      return null; // Return if control is empty to allow required validation to handle it
    }
    const domain = email.substring(email.lastIndexOf('@') + 0).toLowerCase();
    const valid = allowedDomains.includes(domain.toLowerCase());
    return valid ? null : { 'emailDomain': { value: email } };
  };
}

export function strictEmailValidator(): ValidatorFn {
  return (control: AbstractControl): { [key: string]: any } | null => {
    const email = control.value;
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const valid = emailRegex.test(email);
    return valid ? null : { 'Invalid Email': { value: email } };
  };
}