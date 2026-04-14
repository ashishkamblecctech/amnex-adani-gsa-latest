import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonService } from '../../../../common/services/common.service';
import { ToastService } from '../../../../common/services/toast.service';


@Component({
  selector: 'app-gsa-help-home',
  templateUrl: './gsa-help-home.component.html',
  styleUrl: './gsa-help-home.component.scss'
})
export class GsaHelpHomeComponent implements OnInit {
  helpForm: FormGroup;
    file: File;
    constructor(
      private fb: FormBuilder, private commonservice: CommonService, private toastService: ToastService
    ) {
      this.helpForm = this.fb.group({
        name: ['', Validators.required],
        email_id: ['', [Validators.required, Validators.email]],
        message: ['', Validators.required],
        attachment: ['']
      });
    }
  
    ngOnInit(): void {
  
    }

    onChangeFile(event: any) {
      const file = event.target.files[0];
      if (file) {
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
          this.toastService.show('Error', 'Only PDF, JPG, or PNG files are allowed.', 'error');
          this.helpForm.get('attachment')?.reset();
          this.file = undefined;
          return;
        }
        const maxSize = 10 * 1024 * 1024;
        if (file.size > maxSize) {
          this.toastService.show('Error', 'File size must not exceed 10MB.', 'error');
          this.helpForm.get('attachment')?.reset();
          this.file = undefined;
          return;
        }
        this.file = file;
      }
    }
  
    onSubmit() {
      if (this.helpForm.valid) {
        var form_data = new FormData();
        var json_data = this.helpForm.value;
        delete json_data['attachment'];
        form_data.append("data", JSON.stringify(json_data));
        if (this.file != undefined) {
          form_data.append("file", this.file);
        }
        this.commonservice.add_help_support(form_data).subscribe((data: any) => {
          if (data.responseCode == 200) {
            this.toastService.show('Success', data.responseMessage, 'success');
            this.helpForm.reset();
          }
          else {
            this.toastService.show('Error', data.responseMessage, 'error');
          }
        });
      }
    }
  

}
