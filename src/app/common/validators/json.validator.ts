import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class CustomValidators {
    static jsonValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const value = control.value;
            if (typeof value !== 'string') {
                return { 'invalidType': { value: value } }; // Not a string
            }

            try {
                JSON.parse(value);
            } catch (error) {
                return { 'Invalid JSON Format': { value: value } }; // Not a valid JSON format
            }

            return null; // Valid JSON
        };
    }
    static emailDomainValidator(allowedDomains: string[]): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const email = control.value;
            if (email) {
                const domain = email.substring(email.lastIndexOf('@') + 1);
                if (allowedDomains.indexOf(domain) === -1) {
                    return { emailDomain: { value: domain } };
                }
            }
            return null;
        };
    }
    static passwordValidator(): ValidatorFn {
        return (control: AbstractControl): { [key: string]: any } | null => {
            const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/;
            if (!passwordPattern.test(control.value)) {
                return { 'passwordPattern': true };
            }
            return null;
        };
    }
    static passwordMatchValidator(controlName: string, matchingControlName: string): ValidatorFn {
        return (formGroup: AbstractControl): { [key: string]: any } | null => {
            const control = formGroup.get(controlName);
            const matchingControl = formGroup.get(matchingControlName);
            if (control?.value !== matchingControl?.value) {
                matchingControl?.setErrors({ passwordMismatch: true });
            } else {
                matchingControl?.setErrors(null);
            }
            return null;
        };
    }
    static captchaMatchValidator(captchaValue: string): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            console.log(control.value, captchaValue);
            const captchaMatch = control.value === captchaValue;
            return captchaMatch ? null : { 'captchaMismatch': true };
        };
    }
}