import { Directive, Input, OnChanges, SimpleChanges } from '@angular/core';
import { Subject } from 'rxjs';

@Directive({
    selector: '[svgDraw]'
})
export class SvgResponseDirective implements OnChanges {
    @Input('svgDraw') formGroupValue: any;
    formGroupValueChanges: Subject<any> = new Subject<any>();
    private previousFormGroupValue: any;
    constructor() { }
    ngOnChanges(changes: SimpleChanges): void {
        if (changes['formGroupValue']) {
            const currentValue = changes['formGroupValue'].currentValue;
            const previousValue = this.previousFormGroupValue;
            const differences = this.findDifferences(previousValue, currentValue);
            this.formGroupValueChanges.next(differences);
            console.log('Differences:', differences);
            this.previousFormGroupValue = { ...currentValue };
        }
    }

    private findDifferences(previousValue: any, currentValue: any): any {
        const changes: any = {};
        for (const key in currentValue) {
            if (currentValue[key] !== previousValue?.[key]) {
                changes[key] = {
                    previous: previousValue?.[key],
                    current: currentValue[key]
                };
            }
        }
        return changes;
    }
}
