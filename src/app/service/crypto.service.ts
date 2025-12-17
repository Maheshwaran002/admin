import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CredentialsService } from './credentials.service';
import { log } from 'node:console';

@Injectable({
  providedIn: 'root',
})
export class CryptoService {
  constructor(private credentials: CredentialsService) {}

  async encrypt(
    plainText: string,
    isRefreshToken: boolean = false,
    isLogin: boolean
  ) {
    const encoder = new TextEncoder();

    // Static secret key (32 bytes for AES-256)

    // const secretKey = isRefreshToken ? this.credentials.AES_KEY : this.credentials.BANK_AES_KEY;
    // const iv = isRefreshToken ? this.credentials.IV_KEY : this.credentials.BANK_IV_KEY

    let secretKey: string;
    let iv: string;
    if (isRefreshToken) {
      secretKey = this.credentials.REF_AES_KEY;
      iv = this.credentials.REF_IV_KEY;
    } else if (isLogin) {
      secretKey = this.credentials.AES_KEY;
      iv = this.credentials.IV_KEY;
    } else {
      secretKey = this.credentials.BANK_AES_KEY;
      iv = this.credentials.BANK_IV_KEY;
    }

    // Convert the key and IV from strings to byte arrays
    const keyBytes = encoder.encode(secretKey);
    const ivBytes = encoder.encode(iv);
    console.log('key iv', secretKey, iv);
    // Create the key using AES-GCM
    const key = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'AES-GCM', length: 256 },
      false, // whether the key is extractable (no need for encryption)
      ['encrypt', 'decrypt']
    );

    // Encrypt the plaintext
    const cipherText = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: ivBytes, // Initialization Vector
        tagLength: 128,
      },
      key,
      encoder.encode(plainText)
    );

    // Convert encrypted data to Base64
    const cipherArray = new Uint8Array(cipherText);
    const encryptedBase64 = btoa(String.fromCharCode(...cipherArray));
    return encryptedBase64;
  }

  async decrypt(
    encryptedBase64: string,
    isRefreshToken: boolean,
    isLogin: boolean
  ) {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    // const secretKey = isRefreshToken ? this.credentials.AES_KEY : this.credentials.BANK_AES_KEY;
    // const iv = isRefreshToken ? this.credentials.IV_KEY : this.credentials.BANK_IV_KEY;
    let secretKey: string;
    let iv: string;
    if (isRefreshToken) {
      secretKey = this.credentials.REF_AES_KEY;
    } else if (isLogin) {
      secretKey = this.credentials.AES_KEY;
    } else {
      secretKey = this.credentials.BANK_AES_KEY;
    }

    if (isRefreshToken) {
      iv = this.credentials.REF_IV_KEY;
    } else if (isLogin) {
      iv = this.credentials.IV_KEY;
    } else {
      iv = this.credentials.BANK_IV_KEY;
    }

    console.log('decrypt', secretKey, iv);

    const keyBytes = encoder.encode(secretKey);
    const ivBytes = encoder.encode(iv);

    const key = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );

    const encryptedBytes = new Uint8Array(
      atob(encryptedBase64)
        .split('')
        .map((char) => char.charCodeAt(0))
    );

    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: ivBytes, tagLength: 128 },
      key,
      encryptedBytes
    );
    return decoder.decode(decryptedBuffer);
  }

  private addChars = (str: string) => {
    const Len = str.length;
    const first9 = str.substring(0, 9);
    const ExceptFst9 = str.substring(9, Len);
    const repl9 = first9 + str[Len - 9] + (str[0] + ExceptFst9) + '=';
    return repl9;
  };

  private twoRandomNos = (R: number) => {
    const Random1 = Math.floor(Math.random() * 10000 + 1);
    const Random2 = Math.floor(Math.random() * 10000 + 1);
    let value;
    if (R === 1) {
      value = Random1 + '_';
    } else if (R === 2) {
      value = '_' + Random2;
    }
    return value;
  };
  eCopy(str: string) {
    if (str === null || str === '' || str === undefined) {
      return null;
    }
    const encF = window.btoa(this.twoRandomNos(1) + str + this.twoRandomNos(2));
    return this.addChars(encF);
  }

  ePaste(str: string | any) {
    if (str === '' || str === null || str === undefined) {
      return null;
    }
    try {
      str = str.toString();
      const decodeStr = atob(str.slice(0, 9) + str.slice(11, str.length - 1));
      const remove1 = decodeStr.slice(0, decodeStr.lastIndexOf('_'));
      const Final = remove1.slice(remove1.indexOf('_') + 1);
      return Final;
    } catch (error) {
      return str;
    }
  }
}
