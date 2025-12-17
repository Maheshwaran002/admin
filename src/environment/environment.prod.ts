import { HttpHeaders } from "@angular/common/http";
export const SET_BASE_URL = (bankType: string) => {
  console.log('SET_BASE_URL called with:', bankType); // Debug input
  environment.BANK_BASE_URL = bankType;
  console.log('BANK_BASE_URL set to:', environment.BANK_BASE_URL); // Debug after set
  return environment.BANK_BASE_URL;
} 
export const environment = {
    env: 'prod',
    BANK_BASE_URL:''as string,
    BASE_URL:'https://api.vanghee.com/',
    NORECORD_IMG_URL:'assets/images/vng_logo.svg',
    MAIN_PCK:'vngmain/',
    ADMIN_PCK:'vngadmin/',
    UTIL_PCK:'vngutil/',
    SUPPORT_PCK:'vngsup/',
    SECRET_KEY:'5129656749KIVEYF0179859129ACCESF',
    IV_KEY:'B983AC39LF765498',
   
    HTTP_OPTIONS: {
        headers: new HttpHeaders({
            'Content-Type': 'application/json',
        })
    },
    HTTP_OPTIONS_NO_TOKEN: {
        headers: new HttpHeaders({
            'Content-Type': 'application/json',
            'skipToken': 'true',
            'type': '1',
            // 'Accept': 'https://api.postalpincode.in'
            // 'Accept': '*/*'
        })
    },
    
    HTTP_OPTIONS_WITH_CAPTCHA: {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          'Accept': '*/*',
          'Access-Control-Allow-Origin': '*',
          'g-captcha': 'true',
          
        }),
      },

      HTTP_OPTIONS_WITH_ROLE: {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          'Accept': '*/*',
          'Access-Control-Allow-Origin': '*',
          'role': 'true',
        }),
      },
      HTTP_OPTIONS_WITH_Patron: {
        headers: new HttpHeaders({
          'Content-Type': 'application/json',
          'Accept': '*/*',
          'Access-Control-Allow-Origin': '*',
          'patron': 'true',
        }),
      },
   
}

