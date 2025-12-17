import { Injectable } from '@angular/core';
import { FormBuilder, UntypedFormGroup } from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class B2bConfigService {

  constructor(private fb :FormBuilder) { }

 
  get OptionFormGroup(): UntypedFormGroup {
    const group:any = {};
   this.Options.map((el:any) => group[el.fCtrl] = this.fb.group({
        enable: [false],
        reason: [null],
        startTime:[null],
        endTime:[null]
    }))
    
    return this.fb.group(group);
}

get Options(): {label:String,fCtrl:String}[] {
  return [
      {
          label: 'Quick Pay',
          fCtrl: 'quickPay'
      },
      {
          label: 'Quick Collect',
          fCtrl: 'quickCollect'
      },
      {
          label: 'Pay To Mobile',
          fCtrl: 'payToMobile'
      },
      {
          label: 'Credit Card',
          fCtrl: 'creditCard'
      },
      {
          label: 'Bulk Upload',
          fCtrl: 'bulkUpload'
      },
      {
          label: 'Process Payroll',
          fCtrl: 'processPayroll'
      },
      {
          label: 'Bulk Transfer',
          fCtrl: 'bulkTransfer'
      },
      {
          label: 'Pending Approval',
          fCtrl: 'pendingApproval'
      },
      {
          label: 'Direct Tax',
          fCtrl: 'directTax'
      },
      {
          label: 'Bulk Direct Tax',
          fCtrl: 'bulkDirectTax'
      },
      {
          label: 'Custom Duty',
          fCtrl: 'cDuty'
      },
      {
          label: 'GST',
          fCtrl: 'gst'
      },
      {
          label: 'BBPS',
          fCtrl: 'bbps'
      },
      {
          label: 'Custom Clearance',
          fCtrl: 'customClearance'
      },
      {
          label: 'Esic',
          fCtrl: 'esic'
      },
      {
          label: 'Pf',
          fCtrl: 'pf'
      }
  ]
}
}
