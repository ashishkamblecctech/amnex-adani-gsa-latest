import { Component, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../guards/auth.service';
import { LoginService } from '../../../common/services/login.service';
import { DevelopmentService } from '../../../common/services/development.service';
import { ToastService } from '../../../common/services/toast.service';
import { CommonService } from '../../../common/services/common.service';
import { ArcgisAuthenticationService } from '../../../common/services/arcgis-authentication.service';
import { environment } from '../../../../environments/environment.development';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  encapsulation: ViewEncapsulation.None
})
export class LoginComponent {
  loginForm: FormGroup;
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private loginService: LoginService,
    private toastService : ToastService,
    private DS: DevelopmentService,
    private commonservice: CommonService,
    private arcgisAuthenticationService:ArcgisAuthenticationService
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }


  ngOnInit(): void {
    
  }
  ngAfterViewInit(): void {
    this.DS.initializeTooltips();
  }

  onSubmit() {
    if (this.loginForm.valid) {
      const { username, password } = this.loginForm.value;
      this.loginService.login(this.loginForm.value).subscribe((data: any) => {
        if (data.responseCode === 200) {
          this.toastService.show('Success', data.responseMessage, 'success');
          let pages = data.data[0].pages.map(page => page.page_key).join(',');
          let fullname = data.data[0].firstname + " " + data.data[0].lastname;
          this.authService.login(data.data[0].token, data.data[0].role_id, data.data[0].user_id, data.data[0].email_id, pages , data.data[0].unique_no);
          //this.loginService.profile_pic_url = data.data[0].profile_pic;
          localStorage.setItem("profile_pic", data.data[0].profile_pic);


          var form_data = {
            flag: "login",
            unique_no: data.data[0].unique_no,
            user_id: data.data[0].user_id
          }
          //localStorage.setItem('user_id', data.data[0].user_id);
          //localStorage.setItem('email_id', data.data[0].email_id);
          //localStorage.setItem('modules', data.data[0].modules.map(module => module.module_key).join(','));
          
          // var from: any = localStorage.getItem("from");
          // if(from == 'sidePanel'){
          //   this.router.navigate(['/', 'project-plan']);
          //   localStorage.removeItem("from");
          //   if(environment.is_arcgis_service_authentication){
          //     this.getArcgisToken();
          //   }
          // }
          var from: any = localStorage.getItem("from");
          let project_id: any = localStorage.getItem("project_id");
          if(from == 'sidePanel'){
            if(project_id == 224){
              this.router.navigate(['/', 'khavda-plan']);
            }else{
              this.router.navigate(['/', 'project-plan']);
            }
            localStorage.removeItem("from");
            if(environment.is_arcgis_service_authentication){
              this.getArcgisToken();
            }
          }
 
          else{
            this.router.navigate(['/workspace/home']);
            if(environment.is_arcgis_service_authentication){
              this.getArcgisToken();
            }
          }
          this.commonservice.session_management(form_data).subscribe((data: any) => {         
            
          });
        } else {
          this.toastService.show('Error', data.responseMessage, 'error');
        }
      });
    } else {
      // Handle invalid form state
    }
  }


  async getArcgisToken() {
    const token = localStorage.getItem("arcgis_token");
    if(token){
      await this.arcgisAuthenticationService.configure_arcgis_token();
      return token;
    }else{
      var esri_token: any;
      await this.arcgisAuthenticationService.get_arcgis_token().subscribe(async (data: any) => {
        if (data.responseCode === 200) {
          esri_token = data?.data?.[0]?.token;
          if (esri_token) {
            localStorage.setItem('arcgis_token', esri_token);
            await this.arcgisAuthenticationService.configure_arcgis_token();
            //console.log('ArcGIS token saved to localStorage:', token);
          } else {
            console.warn('No token found in response');
          }
        }
      })
      return esri_token;
    }
  }


}
