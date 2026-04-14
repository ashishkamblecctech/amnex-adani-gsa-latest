import { NgModule } from '@angular/core';
import { AsteriskDirective } from '../directives/asterisk.directive';
import { ThemeSwitchPipe } from '../pipes/theme-switch.pipe';
import { ResponsiveColumnsDirective } from '../directives/responsive-columns.directive';
import { TogglePasswordDirective } from '../directives/toggle-password.directive';
import { ScrollActiveDirective } from '../directives/scroll-active.directive';
import { IndeterminatedDirective } from '../directives/indeterminated.directive';
import { RemSizeDirective } from '../directives/rem-size.directive';
import { DateFormatDirective } from '../directives/date-format.directive';
import { DateTimeFormatDirective } from '../directives/date-time-format.directive';

@NgModule({
  declarations: [
    TogglePasswordDirective,
    AsteriskDirective,
    ThemeSwitchPipe,
    ResponsiveColumnsDirective,
    ScrollActiveDirective,
    IndeterminatedDirective,
    RemSizeDirective,
    DateFormatDirective,
    DateTimeFormatDirective
  ],
  exports: [
    TogglePasswordDirective,
    AsteriskDirective,
    ThemeSwitchPipe,
    ResponsiveColumnsDirective,
    ScrollActiveDirective,
    IndeterminatedDirective,
    RemSizeDirective,
    DateFormatDirective,
    DateTimeFormatDirective
  ],
  providers: [ThemeSwitchPipe, RemSizeDirective],
})
export class SharedModule { }
