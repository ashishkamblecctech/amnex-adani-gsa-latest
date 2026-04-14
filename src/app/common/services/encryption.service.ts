import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import * as CryptoJS from 'crypto-js';

@Injectable({
  providedIn: 'root'
})
export class EncryptionService {
  private readonly privateKey :any;
  private readonly secrateKey :any;

  constructor() {
    this.privateKey = CryptoJS.enc.Utf8.parse(environment.PrivateKey);
    this.secrateKey = CryptoJS.enc.Utf8.parse(environment.SecrateKey);
   }

   encrypt(inputText: any) :any {
    var encrypted = CryptoJS.AES.encrypt(
      CryptoJS.enc.Utf8.parse(inputText),
      this.privateKey,
      {
        keySize: 128 / 8,
        iv: this.secrateKey,
        mode: CryptoJS.mode.CBC, // CBC is commonly used with an IV
        padding: CryptoJS.pad.Pkcs7
      }
    );
    return encrypted.toString();
  }

  decrypt(inputText: string): string {
    var decrypted = CryptoJS.AES.decrypt(inputText, this.privateKey, {
      keySize: 128 / 8,
      iv: this.secrateKey,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    return decrypted.toString(CryptoJS.enc.Utf8);
  }
}
