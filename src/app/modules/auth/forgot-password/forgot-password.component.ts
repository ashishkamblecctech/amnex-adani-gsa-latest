import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DevelopmentService } from '../../../common/services/development.service';
import { LoginService } from '../../../common/services/login.service';
import { ToastService } from '../../../common/services/toast.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent implements OnInit {
  forgotPasswordForm: FormGroup = new FormGroup({});
  step: number;
  is_email_entered: boolean;
  is_otp_entered: boolean;
  is_pass_conf_entered: boolean;

  constructor(private fb: FormBuilder, private DS: DevelopmentService, private loginService: LoginService, private toastService: ToastService , private router:Router) {
    this.step = 1;
  }

  resendOtp(){
    this.sendOTP();
  }

  resend_btn: boolean = true;
  display_time: any;
  timer_countdown: any;
  timer(minute) {
    // let minute = 1;
    let seconds: number = minute * 60;
    let textSec: any = "0";
    let statSec: number = 60;

    const prefix = minute < 10 ? "0" : "";

    this.timer_countdown = setInterval(() => {
      seconds--;
      if (statSec != 0) statSec--;
      else statSec = 59;

      if (statSec < 10) {
        textSec = "0" + statSec;
      } else textSec = statSec;

      this.display_time = `${prefix}${Math.floor(seconds / 60)}:${textSec}`;

      if (seconds == 0) {
        this.resend_btn = false;
        clearInterval(this.timer_countdown);
      }
    }, 1000);
  }

  ngOnInit() {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      otp: ['', [Validators.required, Validators.maxLength(6), Validators.minLength(6)]],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required, Validators.minLength(8)]]
    });

    this.is_email_entered = true;
    this.is_otp_entered = true;
    this.is_pass_conf_entered = true;

  }

  checkEmailValidation() {
    if (this.forgotPasswordForm.get('email')?.valid) {
      this.is_email_entered = false;
    }
    else {
      this.is_email_entered = true;
    }
  }

  checkOTPValidation() {
    if (this.forgotPasswordForm.get('otp')?.valid) {
      this.is_otp_entered = false;
    }
    else {
      this.is_otp_entered = true;
    }
  }

  checkPassConfirmValidation() {

    if (this.forgotPasswordForm.get('newPassword')?.valid && this.forgotPasswordForm.get('confirmPassword')?.valid) {
      this.is_pass_conf_entered = false;
    }
    else {
      this.is_pass_conf_entered = true;
    }

  }

  sendOTP() {
    // if (this.forgotPasswordForm.get('email')?.valid) {
    //   // Logic to send OTP
    //   console.log(`OTP sent to ${this.forgotPasswordForm.get('email')?.value}`);
    //   this.step = 2;
    // } else {
    //   this.forgotPasswordForm.markAllAsTouched();
    // }
    //this.step = 2;
    clearInterval(this.timer_countdown);
    this.timer(2);
    var form_data = {
      email_id: this.forgotPasswordForm.get('email').value
    }

    this.loginService.sendOTP(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.toastService.show('Success', data.responseMessage, 'success');
        this.step = 2;
      } else {
        this.toastService.show('Error', data.responseMessage, 'error');
      }
    })


  }

  verifyOTP() {
    // if (this.forgotPasswordForm.get('otp')?.valid) {
    //   // Logic to verify OTP
    //   console.log(`OTP verified for ${this.forgotPasswordForm.get('email')?.value}`);
    //   this.step = 3;
    // } else {
    //   this.forgotPasswordForm.markAllAsTouched();
    // }

    var form_data = {
      email_id: this.forgotPasswordForm.get('email').value,
      otp: this.forgotPasswordForm.get('otp').value
    }

    this.loginService.verifyOTP(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.toastService.show('Success', data.responseMessage, 'success');
        this.step = 3;
      } else {
        this.toastService.show('Error', data.responseMessage, 'error');
      }
    })


  }

  resetPassword() {
    // if (this.forgotPasswordForm.get('newPassword')?.value === this.forgotPasswordForm.get('confirmPassword')?.value) {
    //   // Logic to reset password
    //   console.log(`Password reset for ${this.forgotPasswordForm.get('email')?.value}`);
    //   // Reset form or redirect to login page
    // } else {
    //   this.forgotPasswordForm.markAllAsTouched();
    // }

    if (this.forgotPasswordForm.controls['newPassword'].value != this.forgotPasswordForm.controls['confirmPassword'].value) {
      this.forgotPasswordForm.controls['confirmPassword'].setErrors({ invalid: true });
      this.toastService.show('Alert!', 'Confirm Password Must Match', 'info');
      return;
    }

    var form_data = {
      email_id: this.forgotPasswordForm.get('email').value,
      new_password: this.forgotPasswordForm.get('newPassword').value
    }

    this.loginService.forgotPassword(form_data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.toastService.show('Success', data.responseMessage, 'success');
        this.router.navigate(['/auth/login']);
        this.step = 3;

      } else {
        this.toastService.show('Error', data.responseMessage, 'error');
      }
    })


  }

  goBack() {
    if (this.step > 1) {
      this.step--;
    }
    this.forgotPasswordForm.reset();
    return false;
  }
}
