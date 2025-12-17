import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class UtilService {

  constructor() { }
  
}
export function RemoveDuplicates(myArr: any[], prop: string) {
  return myArr.filter((obj, pos, arr) => {
      return arr.map(mapObj => mapObj[prop]).indexOf(obj[prop]) === pos;
  });
}

export function CloneArray(data: any[]) {
  return data.map(a => { return { ...a } })
}


export function ToUppercase(value: string) {
  if (value === null || value === undefined) { return null; }
  if (typeof value === 'number') { return value; }
  return value.trim().toUpperCase();
}

export function ToLowercase(value: string) {
  if (value === null || value === undefined) { return null; }
  if (typeof value === 'number') { return value; }
  return value.trim().toLowerCase();
}

export function ToString(value: any) {
  if (CheckValidity(value)) { return null; }
  return value.toString().trim();
}

export function TextValidate(value: any) {
  if (CheckValidity(value)) { return null; }
  return value.trim();
}

export function RemoveSpecialChar(value: string) {
  if(CheckValidity(value)) { return null;}
  return value.replace(/[^\w\s]/gi, '');
}

export function CheckValidity(value: any): boolean {
  if (value !== null && value !== undefined) {
      value = value.toString().trim();
  }

  return (value === null || value === undefined || value.trim() === '' || value === 'null') ? true : false;
}

export function TodayDateFormat(date?: Date, format?: string) {
  if(!date) date = new Date()

  let dd = date.getDate().toString();
  if (dd.length < 2) {
      dd = '0' + dd;
  }

  let mm = (date.getMonth() + 1).toString();
  if (mm.length < 2) {
      mm = '0' + mm;
  }
  const yyyy = date.getFullYear();
  if(format === "IN"){
      return dd + '-' + mm + '-' + yyyy;
  }else{
      return yyyy + '-' + mm + '-' + dd;
  }
}
