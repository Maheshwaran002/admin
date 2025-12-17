export interface tokenModel {
  aesKey(aesKey: any, ivKey: any): unknown;
  responseStatus: string;
  successOrErrorMsg: string;
  id: string;
  ctpe: string;
  patron: string;
  role: string;
  key: string;
  resetPassword: string;
  transOtp: string;
  subScriptionType: string;
  mobileNo: string;
  name: string;
  lastLoginDate: string;
  tokenResponse: {
    token: string;
    tokenType: string;
    message: string;
    expiry: Number;
    apiKey: string;
  };
}
export interface apiResponseModel {
  code: number;
  message: string;
  response: string;
  value: any;
}
export interface userTableMode {
  id: number;
  userId: string;
  emailId: string;
  loginPwd: string;
  accStatus: string;
  userName: string;
  userType: string;
  accessType: string;
  loginIp: string;
  lastLoginDate: string;
  loginAttempts: number;
  exclusion: number;
  otpFlg: number;
  setting: string;
  emailFlg: string;
  pwdReset: string;
  createdDate: string;
  updDate: string;
}
export interface DynamicColumn {
  id: string;
  header: string;
}