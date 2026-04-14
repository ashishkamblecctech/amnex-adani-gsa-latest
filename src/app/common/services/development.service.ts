import { Injectable } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { PlatformService } from './platform.service';

declare const bootstrap: any;
@Injectable({
    providedIn: 'root'
})
export class DevelopmentService {
    constructor(private fb: FormBuilder, private platformService: PlatformService) { }
    public ReportDate: any = new Date();
    public formattedDate: any;
    public getDate() {
        const year = this.ReportDate.getFullYear();
        const month = String(this.ReportDate.getMonth() + 1).padStart(2, '0'); // Adding 1 to get correct month (as it's zero-based)
        const day = String(this.ReportDate.getDate()).padStart(2, '0');
        this.formattedDate = `${year}-${month}-${day}`;
        return this.formattedDate;
    }

    markFormGroupTouched(formGroup: FormGroup) {
        Object.keys(formGroup.controls).forEach(controlName => {
            const control = formGroup?.get(controlName);
            if (control instanceof FormControl) {
                if (!control.touched) {
                    control.markAsTouched();
                    control.updateValueAndValidity();
                }
            } else if (control instanceof FormGroup) {
                this.markFormGroupTouched(control);
            } else if (control instanceof FormArray) {
                this.markFormArrayTouched(control);
            }
        });
    }
    markFormArrayTouched(formArray: FormArray) {
        formArray.controls.forEach(control => {
            if (control instanceof FormGroup) {
                this.markFormGroupTouched(control);
            } else if (control instanceof FormArray) {
                this.markFormArrayTouched(control);
            }
        });
    }
    markFormGroupUntouched(formGroup: FormGroup) {
        Object.keys(formGroup.controls).forEach(controlName => {
            const control = formGroup?.get(controlName);
            if (control instanceof FormControl) {
                if (control.touched) {
                    control.markAsUntouched();
                    control.updateValueAndValidity();
                }
            } else if (control instanceof FormGroup) {
                this.markFormGroupUntouched(control);
            } else if (control instanceof FormArray) {
                this.markFormArrayUntouched(control);
            }
        });
    }

    markFormArrayUntouched(formArray: FormArray) {
        formArray.controls.forEach(control => {
            if (control instanceof FormGroup) {
                this.markFormGroupUntouched(control);
            } else if (control instanceof FormArray) {
                this.markFormArrayUntouched(control);
            }
        });
    }
    setControl(formGroup: FormGroup, controlName: string, defaultValue: any, validators?: any[]): void {
        if (formGroup.get(controlName)) {
            return;
        }
        const control = this.fb.control(defaultValue, validators);
        formGroup.addControl(controlName, control);
    }
    removeControls(formGroup: FormGroup, controlNames: string[]): void {
        controlNames.forEach(controlName => {
            if (formGroup.get(controlName)) {
                formGroup.removeControl(controlName);
            }
        });
    }
    filterAndSetValue(control: AbstractControl | null) {
        const value = control?.value;
        if (value !== undefined && value !== null) {
            const filteredValue = value.toString().replace(/^0+(?=\d)/, ''); // Remove leading zeros
            const intValue = parseInt(filteredValue, 10) || 0; // Convert to integer, default to 0 if NaN
            intValue.toString() !== filteredValue && control?.setValue(intValue); // Set the filtered and converted value
        }
    };
    updateEmptyValuesToNull(obj: { [key: string]: any }): { [key: string]: any } {
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                if (obj[key] === '' || obj[key] === "" || obj[key] === undefined) {
                    obj[key] = null;
                }
            }
        }
        return obj;
    }
    initializeTooltips() {
        if (this.platformService.isBrowser()) {
            this.destroyTooltips();
            setTimeout(() => {
                const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
                tooltipTriggerList.forEach((tooltipTriggerEl) => {
                    const tooltipInstance = new bootstrap.Tooltip(tooltipTriggerEl, {
                        trigger: 'hover' // This ensures tooltips are triggered on mouseenter and hide on mouseleave
                    });
                    this.tooltipInstances.push(tooltipInstance);
                });
            }, 100);
        }
    }

    // initializeTooltips() {
    //     this.destroyTooltips(); // Destroy any existing tooltips to avoid duplicates
    //     setTimeout(() => {
    //         const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    //         tooltipTriggerList.forEach((tooltipTriggerEl) => {
    //             const tooltipInstance = new bootstrap.Tooltip(tooltipTriggerEl, {
    //                 trigger: 'manual' // Use manual trigger to control tooltip visibility
    //             });

    //             this.tooltipInstances.push(tooltipInstance);

    //             // Add click event listener to toggle tooltip on click
    //             tooltipTriggerEl.addEventListener('click', function () {
    //                 if (tooltipTriggerEl.getAttribute('aria-describedby')) {
    //                     tooltipInstance.hide(); // Hide tooltip if already shown
    //                 } else {
    //                     tooltipInstance.show(); // Show tooltip on click
    //                 }
    //             });
    //         });
    //     }, 500);
    // }

    tooltipInstances = [];
    destroyTooltips() {
        this.tooltipInstances.forEach((tooltipInstance) => {
            tooltipInstance.dispose();
        });
        this.tooltipInstances = [];
    }
}
