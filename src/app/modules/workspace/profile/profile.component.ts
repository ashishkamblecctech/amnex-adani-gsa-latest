import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import Cropper from 'cropperjs';
declare const bootstrap: any;
import { WorkspaceService } from '../../../common/services/workspace.service';
import { PlatformService } from '../../../common/services/platform.service';
import { ToastService } from '../../../common/services/toast.service';
import { WorkspaceComponent } from '../workspace.component';
import { WorkSpaceLayoutComponent } from '../../../layout/work-space-layout/work-space-layout.component';
import { WorkspaceService1 } from '../../../common/services/workspace1.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  passwordForm: FormGroup;
  userForm: FormGroup;
  profile_pic: string;
  email_id: string = '12345678@adani.com';
  employee_id: string;
  fullname: string = 'Adani User';
  profile_pic_name: any;
  profile_pic_url: any;

  businesses = [];
  project_name = [];

  cropperModal: any;
  cropper!: Cropper;
  profilePictureForm: FormGroup<any>;

  constructor(
    private fb: FormBuilder,
    private workspaceService: WorkspaceService1,
    private platformService: PlatformService,
    private toastService: ToastService,
    private workspaceLayoutComponent: WorkSpaceLayoutComponent
  ) {
    this.passwordForm = this.fb.group({
      oldPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    });
    this.userForm = this.fb.group({
      firstName: ['', [Validators.required]],
      middleName: [''],
      lastName: ['', [Validators.required]],
      email_id: [{ value: '' }, [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.getProfileDetails();
    this.get_business_and_profile_details();
    if (this.platformService.isBrowser()) {
      this.cropperModal = new bootstrap.Modal(document.getElementById('cropperModal')!, { focus: true, keyboard: false, static: false });
      this.cropperModal._element.addEventListener('hidden.bs.modal', () => {
        if (this.cropper) {
          this.cropper.destroy();
        }
      });
      this.cropperModal._element.addEventListener('show.bs.modal', () => {

      });
    }
  }

  get_profile_pic(event: any) {
    const imgElement = document.getElementById('profile_pic_id') as HTMLImageElement;
    imgElement.setAttribute("src", this.profile_pic_url);
    
    const file = event.target.files[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        this.toastService.show('Error', 'Only JPG, or PNG files are allowed.', 'error');
        return;
      }
    }

    // const maxSizeInBytes = 500 * 1024;
    // if (file.type.startsWith('image/')) {

    //   if (file.size <= maxSizeInBytes) {

    const reader = new FileReader();

    reader.readAsDataURL(file);
    reader.onload = function () {
      var data: any = reader.result;
      const imgElement = document.getElementById('profile_pic_id') as HTMLImageElement;
      imgElement.setAttribute("src", data);
    };

        // reader.onload = (e) => {
        //   const imageSrc = e.target?.result as string;
        //   const imgElement = document.getElementById('profile_pic_id') as HTMLImageElement;
        //   imgElement.setAttribute("src" ,  imageSrc);
        //   //this.cropperModal.show();
        //   //const cropperElement = document.getElementById('cropper') as HTMLImageElement;
        //   // setTimeout(() => {
        //   //   this.cropper = new Cropper(cropperElement, {
        //   //     aspectRatio: 1,
        //   //     scalable: true,
        //   //     viewMode: 2,
        //   //     crop: (event) => {

        //   //     },
        //   //     autoCropArea: 1, // Ensure the initial crop area covers the entire image
        //   //     dragMode: 'move', // Allow dragging to move the image within the container
        //   //     responsive: true, // Update crop box on resize
        //   //     cropBoxResizable: true,
        //   //     minContainerWidth: 320,
        //   //     minContainerHeight: 320
        //   //   });
        //   //   // Set image source for Cropper
        //   //   this.cropper.replace(imageSrc);
        //   // }, 1500);
        // };
       

    //   } else {
    //     this.toastService.show('Selected Image File is too large', 'File size exceeds 500 KB limit!', 'error');
    //   }
    // } else {
    //   this.toastService.show('Select Image File', 'The selected file is not an image.', 'error');
    // }

    this.profile_pic_name = file;
    
    
  }

  onSubmitUserForm() {
    if (this.userForm.valid) {
      var form_data = new FormData();
      this.userForm.value['flag'] = 'update';
      form_data.append("data", JSON.stringify(this.userForm.value));
      if (this.profile_pic_name != undefined && this.profile_pic_name != null) {
        form_data.append("profile_pic", this.profile_pic_name);
      }
      this.workspaceService.update_profile_details(form_data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.getProfileDetails();
          this.toastService.show('Success', data.responseMessage, 'success');
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      });
    }
  }

  onSubmitChangePassword() {
    if (this.passwordForm.valid) {
      if (this.passwordForm.controls['newPassword'].value != this.passwordForm.controls['confirmPassword'].value) {
        this.passwordForm.controls['confirmPassword'].setErrors({ invalid: true });
        this.toastService.show("Error" , "Confirm Password Does not match" , "error");
        return;
      }
      this.passwordForm.value['user_id'] = localStorage.getItem('user_id');
      this.passwordForm.value['email_id'] = localStorage.getItem('email_id');
      this.passwordForm.value['password'] = this.passwordForm.controls['oldPassword'].value;
      this.passwordForm.value['new_password'] = this.passwordForm.controls['newPassword'].value;

      delete this.passwordForm.value.oldPassword;
      delete this.passwordForm.value.newPassword;
      delete this.passwordForm.value.confirmPassword;

      this.workspaceService.change_user_password(this.passwordForm.value).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.toastService.show('Success', data.responseMessage, 'success');
          this.passwordForm.reset();
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      });
    }
  }

  onClearPasswordForm() {
    this.passwordForm.reset();
  }

  onClearUserForm() {
    //this.userForm.reset();
    this.userForm.patchValue({ firstName: '', middleName: '', lastName: '' });
  }

  getProfileDetails() {
    this.email_id = localStorage.getItem("email_id");
    if (this.email_id != "" && this.email_id != null) {
      let data = { "email_id": this.email_id, "flag": "fetch" };
      this.workspaceService.get_profile_details(data).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.profile_pic = '';
          this.email_id = data.data[0].email_id;
          this.employee_id = data.data[0].employee_id;
          this.fullname = data.data[0].firstname + " " + data.data[0].lastname;

          this.userForm.patchValue({
            firstName: data.data[0].firstname,
            middleName: data.data[0].middlename,
            lastName: data.data[0].lastname,
            email_id: data.data[0].email_id
          });

          if (data.data[0].profile_pic != "") {
            this.profile_pic_url = data.data[0].profile_pic;
            localStorage.setItem('profile_pic' , this.profile_pic_url);
            this.workspaceLayoutComponent.profile_pic_url = this.profile_pic_url;
          }
          else {
            this.profile_pic_url = "assets/images/png/user-img.png";
          }

        }
      }, (error: any) => {
      })
    }
  }


  get_business_and_profile_details() {
    let data = { "user_id": localStorage.getItem("user_id") };
    this.workspaceService.get_business_and_project_details(data).subscribe((data: any) => {
      if (data.responseCode === 200) {
        this.businesses = data.data;
      } else {
        this.toastService.show('Error', data.responseMessage, 'error');
      }
    });

  }
  handleCropEvent(): void {
    if (this.cropper) {
      const croppedCanvas = this.cropper.getCroppedCanvas();
      const resizedCanvas = document.createElement('canvas');
      const resizedContext = resizedCanvas.getContext('2d')!;
      resizedCanvas.width = 200;
      resizedCanvas.height = 200;
      resizedContext.drawImage(croppedCanvas, 0, 0, 200, 200);
      const resizedImageData = resizedCanvas.toDataURL('image/png'); // Adjust format as needed
      this.profile_pic_url = resizedImageData;
      this.cropperModal.hide();
    }
  }
  projectNames(data: any): string {
    return data.map((project: any) => project.project_name).join(', ');
  }

}
