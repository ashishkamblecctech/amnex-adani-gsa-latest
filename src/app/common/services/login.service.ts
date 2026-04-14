import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';
import { map, catchError, tap } from 'rxjs/operators';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../Models/User';
import { Router } from '@angular/router';
import { PlatformService } from './platform.service'; // Adjust the path as necessary

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private currentUserSubject: BehaviorSubject<User> | null = null;
  public currentUser: Observable<User> | null = null;
  private tokenExpirationTime: number = 120; // 2 minutes
  private settingValue: number = 2; // Example setting value
  public profile_pic_url: any;

  constructor(
    private http: HttpClient, 
    private router: Router,
    private platformService: PlatformService // Inject PlatformService
  ) {
    if (this.platformService.isBrowser()) {
      const curUser = localStorage.getItem('userData');
      if (curUser) {
        this.currentUserSubject = new BehaviorSubject<User>(JSON.parse(curUser));
        this.currentUser = this.currentUserSubject.asObservable();
      }
    }
  }

  public login(data: any) {
    return this.http.post<any>(environment.baseUrl + '/weblogin', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public registration(data: any) {
    return this.http.post<any>(environment.baseUrl + '/registeruser', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public sendOTP(data: any) {
    return this.http.post<any>(environment.baseUrl + '/send_OTP', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public verifyOTP(data: any) {
    return this.http.post<any>(environment.baseUrl + '/verify_otp', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public forgotPassword(data: any) {
    return this.http.post<any>(environment.baseUrl + '/forgot_password', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public getIPAddress() {
    return this.http.get("https://api.ipify.org/?format=json");
  }

  public loginOpenID(data: any) {
    return this.http.post<any>(environment.baseUrl + '/auth/loginOpenID', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public refreshToken(): void {
    if (this.platformService.isBrowser() && !!localStorage.getItem('userData')) {
      const refreshUserTokens = JSON.parse(localStorage.getItem('userData') || '{}');
      let body = {
        refresh_token: refreshUserTokens.refresh_token,
        authorizationCode: refreshUserTokens.authorizationCode
      };

      this.http.post<any>(environment.baseUrl + '/auth/GetRefreshAccessToken', body).subscribe(
        (data: any) => {
          if (data != '{}') {
            refreshUserTokens.token = data.accessToken;
            refreshUserTokens.refreshToken = data.refreshToken;
            localStorage.setItem('userData', JSON.stringify(data));
          } else {
            const userData = JSON.parse(localStorage.getItem('userData') || '{}');
            localStorage.removeItem('userData');
            this.IDAMlogOut(userData.idToken);
            this.router.navigate(['/home/landing']);
          }
        }
      );
    }
  }

  public isTokenExpired(): boolean {
    const currentTime = new Date().getTime() / 1000;
    return this.tokenExpirationTime < currentTime;
  }

  public LoginPostOIDC(data: any) {
    return this.http.post<any>(environment.baseUrl + '/auth/LoginPostOIDC', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public saveProfileData(data: any) {
    return this.http.post<any>(environment.baseUrl + '/api/Auth/ChangePassword', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public getMyApplicationAccess(data: any) {
    return this.http.post<any>(environment.baseUrl + '/auth/GetMyApplicationAccess', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public getToken(code: any) {
    return this.http.get<any[]>(environment.baseUrl + '/auth/GetToken' + '?code=' + code);
  }

  public IDAMlogOut(idToken: any) {
    return this.http.get<any[]>(environment.baseUrl + '/auth/Logout' + '?id_token=' + idToken);
  }

  public saveProfileImage(data: any) {
    return this.http.post<any>(environment.baseUrl + 'Profile/SaveProfile', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public getProfileImage(data: any) {
    return this.http.post<any>(environment.baseUrl + 'Profile/GetProfile', data)
      .pipe(map((result: any) => {
        return result;
      }));
  }

  public menuitems: any = [
    { path: '', text: 'HOME' },
    { path: '/test', text: 'ABOUT MH-UCDH' },
    { path: '/test', text: 'SCHEMES' },
    { path: '/test', text: 'GALLERY' },
    { path: '/test', text: 'CONTACT US' },
    { path: '/test', text: 'FAQs' },
  ];
}

// import { Injectable } from '@angular/core';
// import { HttpClient } from '@angular/common/http';
// import { environment } from '../../../environments/environment.development';
// import { map, catchError, tap } from 'rxjs/operators';
// import { BehaviorSubject, Observable } from 'rxjs';
// import { User } from '../Models/User';
// import { Router } from '@angular/router';

// @Injectable({
//   providedIn: 'root'
// })
// export class LoginService {
//   private currentUserSubject: BehaviorSubject<User>;
//   public currentUser: Observable<User>;
//   // Base URL of the token refresh API endpoint
//   //private refreshTokenUrl = environment.baseUrl + '/api/Auth/GetRefreshAccessToken';
//   private tokenExpirationTime: number = 120; //  2 minte
//   private settingValue: number = 2; //  5 minte
//   public profile_pic_url: any;

//   constructor(private http: HttpClient, private router: Router) {
//     /*
//     var accessTime = (this.settingValue) * 60; //Convert the data from Minute - 3 to Seconds
//     localStorage.removeItem("refreshTokenTime");
//     localStorage.setItem("refreshTokenTime", (Date.now() + accessTime * 1000).toString());
    
//     const curUser = localStorage.getItem('userData');
//     */
//     /*
//     if(curUser){
//       this.currentUserSubject = new BehaviorSubject<User>(JSON.parse(curUser));
//     }*/
//     //this.setTokerExpiration();

//     // this.currentUser = this.currentUserSubject.asObservable();
//   }


//   //  public setTokerExpiration(){
//   //   this.currentUserSubject = new BehaviorSubject<User>(JSON.parse(localStorage.getItem('currentUser') || '{}'));
//   //   this.currentUser = this.currentUserSubject.asObservable();
//   //   if(this.currentUserSubject.value.token){
//   //     const token = this.currentUserSubject.value.token;
//   //     const decodedToken: any = jwtDecode.jwtDecode(token);
//   //     this.tokenExpiration = decodedToken.exp;;
//   //     // console.log('Set',this.tokenExpiration);      
//   //     this.checkTokenExpiration();
//   //   }
//   // }


//   public login(data: any) {
//     return this.http.post<any>(environment.baseUrl + '/weblogin', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }

//   public registration(data: any) {
//     return this.http.post<any>(environment.baseUrl + '/registeruser', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }


//   public sendOTP(data: any) {
//     return this.http.post<any>(environment.baseUrl + '/send_OTP', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }

//   public verifyOTP(data: any) {
//     return this.http.post<any>(environment.baseUrl + '/verify_otp', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }

//   public forgotPassword(data: any) {
//     return this.http.post<any>(environment.baseUrl + '/forgot_password', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }

//   public getIPAddress() {
//     return this.http.get("https://api.ipify.org/?format=json");
//   }

//   public loginOpenID(data: any) {
//     return this.http.post<any>(environment.baseUrl + '/auth/loginOpenID', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }

//   // Method to refresh the token
//   /*
//   public refreshToken1(data): Observable<any> {
//     // Make an HTTP request to the token refresh endpoint
//     return this.http.post(this.refreshTokenUrl, data).pipe(
//       // Handle successful response
//       tap((response: any) => {
//         // Update the access token in local storage or wherever it's stored
//         // For example:
//         // localStorage.setItem('accessToken', response.accessToken);
//       }),
//       // Handle error response
//       catchError(error => {
//         // Handle token refresh error
//         // For example, redirect to login page or log the error
//         // Example:
//         // console.error('Error refreshing token:', error);
//         throw error; // Re-throw the error to propagate it to the caller
//       })
//     );
//   }*/

//   public refreshToken(): void {
//     console.log(!!localStorage.getItem('userData'));
//     // let clientobject = { 'clientid': this.currentUserValue.clientid };

//     // //Here First need to update the RefreshToken Local Storage
//     // this.clientService.readCyberSecurityData(clientobject).subscribe((data:any) => {
//     //  if (data.length == 2) {
//     //    var accessTime = (parseInt(data[0].settingvalue) - 2) * 60; //Convert the data from Minute - 3 to Seconds
//     //    localStorage.removeItem("refreshTokenTime");
//     //    localStorage.setItem("refreshTokenTime", (Date.now() + accessTime * 1000).toString());
//     //  }
//     // });

//     //Then need to call and refresh the token
//     //localStorage.setItem('userData','{"sub":null,"email":"taha@amnex.com","preferred_username":null,"name":"taha123","dob":null,"given_name":null,"family_name":null,"updated_at":"0001-01-01T00:00:00","idToken":"eyJhbGciOiJIUzI1NiJ9.eyJpc3MiOiJlbUlEQU0iLCJzdWIiOiJ0YWhhMTIzIiwibmFtZSI6InRhaGExMjMiLCJhdWQiOiI1M2FkMTI1N2I0YzRiM2MzNDg0YzRhOGVlZjdhMjYzNDQ5YWQ5ZCIsInNjb3BlIjoidXNlciIsImVtYWlsIjoidGFoYUBhbW5leC5jb20iLCJtb2JpbGVOdW0iOiI5ODY3ODIzMjU2IiwiZXhpc3RpbmdVc2VyTmFtZSI6IiIsImFjY2Vzc01vZGUiOiJ3cml0ZSIsImlhdCI6MTcxMzkzNDkwNiwiZXhwIjoxNzEzOTM1MDI2fQ.Y_sv_0EoqiPFT7xBzvMXJgaN9aKijdxBMBLcdloHvnU","access_token":"857319e37baa6917db98864649de59da77c3495","refresh_token":"6e83f311fb1db1d8bb14109af1c593279ad52185","mobile":"9867823256","authorizationCode":"IKPgQTttCrauLkBc1hQUTEP/MCiZWmgkBVKJKg8IpzrI4oof0fbPEq6CvTBO2N7brMgHVdI1F8uyPiUDn05/DVHb4N/jOutFdi6KBQ157ijLV0QvBGbjzNhC//NK 21C1BpSC9vXRJ5Ok2JBE9qKSp/fmdpNA c7ga7sDjNFuuIWQGeKU2BrADpdB1GoCkciBXLal4oM XsNDi3Jjg1S  1rddVG5BvXpgNj ycnMjgbop5o8S3jPXwYV0vQZ7YXY6hXVQ5bxiIadmVT60/x9B4AkU8TEkT/YnsBCvLJMcYHacQMltmp8fknZvVzh//7O9Mdh6ZsyymXLOm0plptkA=="}')
//     if (!!localStorage.getItem('userData') != null) {

//       const refreshUserTokens = JSON.parse(localStorage.getItem('userData') || '{}');
//       let body = {
//         refresh_token: refreshUserTokens.refresh_token,
//         authorizationCode: refreshUserTokens.authorizationCode

//       };
//       //  this.http.post<any>(this.refreshTokenUrl,JSON.stringify(body))
//       //   .pipe(map((result: any) => {
//       //     return result;
//       //   }));

//       this.http.post<any>(environment.baseUrl + '/auth/GetRefreshAccessToken', body).subscribe(
//         (data: any) => {
//           if (data != '{}') {
//             //this.consentManag.isLoggedIn = true;
//             refreshUserTokens.token = data.accessToken;
//             refreshUserTokens.refreshToken = data.refreshToken;
//             localStorage.removeItem('userData');
//             localStorage.setItem('userData', JSON.stringify(data));
//           }
//           else {
//             var data: any = !!localStorage.getItem('userData');
//             data = JSON.parse(data);
//             localStorage.removeItem('userData');
//             //this.consentManag.isLoggedIn = false;
//             console.log(this.IDAMlogOut(data.idToken));
//             this.IDAMlogOut(data.idToken);
//             this.router.navigate(['/home/landing']);
//           }

//         }
//       );
//     }
//   }

//   // Method to check if the token is expired
//   public isTokenExpired(): boolean {
//     const currentTime = new Date().getTime() / 1000;
//     return this.tokenExpirationTime < currentTime;
//   }
//   public LoginPostOIDC(data: any) {
//     return this.http.post<any>(environment.baseUrl + '/auth/LoginPostOIDC', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }
//   public saveProfileData(data: any) {
//     return this.http.post<any>(environment.baseUrl + '/api/Auth/ChangePassword', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }
//   public getMyApplicationAccess(data: any) {
//     return this.http.post<any>(environment.baseUrl + '/auth/GetMyApplicationAccess', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }

//   public getToken(code: any) {
//     return this.http.get<any[]>(environment.baseUrl + '/auth/GetToken' + '?code=' + code);
//   }
//   public IDAMlogOut(idToken: any) {
//     return this.http.get<any[]>(environment.baseUrl + '/auth/Logout' + '?id_token=' + idToken);
//   }
//   public menuitems: any = [
//     { path: '', text: 'HOME' },
//     { path: '/test', text: 'ABOUT MH-UCDH' },
//     { path: '/test', text: 'SCHEMES' },
//     { path: '/test', text: 'GALLERY' },
//     { path: '/test', text: 'CONTACT US' },
//     { path: '/test', text: 'FAQs' },

//   ];
//   public citizenmenuitems() {

//   }

//   public saveProfileImage(data: any) {
//     return this.http.post<any>(environment.baseUrl + 'Profile/SaveProfile', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }

//   public getProfileImage(data: any) {
//     return this.http.post<any>(environment.baseUrl + 'Profile/GetProfile', data)
//       .pipe(map((result: any) => {
//         return result;
//       }));
//   }

//   // public citizenmenuitems: any = [
//   //   { path: '', text: 'My Dashboard' },
//   //   { path: '/test', text: 'My Profile' },

//   // ];
// }
