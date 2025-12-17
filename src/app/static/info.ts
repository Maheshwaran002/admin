export const vangheeUrl = ['vanghee-config/get'];
export const moduleName = {
  userLock: 'userLock',
  approveUser: 'approveUser',
  getCompBank: 'getCompBank',
  saveBlockBank: 'saveBlockBank',
  delBlockBank: 'delBlockBank',
  editBank: 'editBank',
  delBank: 'delBank',
  saveBlockGst: 'saveBlockGst',
  delBlockGst: 'delBlockGst',
  saveBlockPan: 'saveBlockPan',
  delBlockPan: 'delBlockPan',
  updSubsciStatus: 'updSubsciStatus',
  getOnboardDtls: 'getOnboardDtls',
  getPayReqDtls: 'getPayReqDtls',
  transReport: 'transReport',
  b2bSurvey: 'b2bSurvey',
  invoiceLog: 'getInvreqDtls',
  saveTanDtls: 'saveTanDtls',
  editBankList: 'editBankList',
  getAllBankList: 'getAllBankList',
  getServiceProviderDtls: 'getServiceProviderDtls',
  updServiceProviderDtls: 'updServiceProviderDtls',
  saveServiceProviderDtls: 'saveServiceProviderDtls',
  delServiceProviderDtls: 'delServiceProviderDtls',
};
export const b2bCOnfig = {
  configurations: {
    options: {
      quickPay: {
        enable: true,
        reason:
          'Dear Customer,\n <br>\n Quick Payments are temporarily halted due to network issues. Will be resumed soon.',
        startTime: null,
        endTime: null,
      },
      quickCollect: {
        enable: true,
        reason: null,
        startTime: null,
        endTime: null,
      },
      payToMobile: {
        enable: true,
        reason: null,
        startTime: null,
        endTime: null,
      },
      creditCard: {
        enable: true,
        reason: null,
        startTime: null,
        endTime: null,
      },
      bulkUpload: {
        enable: true,
        reason:
          'Dear Customer,\n <br>\n Bulk payment services have been temporarily halted due to some technical changes being implemented at the bank side. Same feature will be resumed soon',
        startTime: null,
        endTime: null,
      },
      processPayroll: {
        enable: true,
        reason:
          'Dear Customer,\n<br>\nBulk payment services have been temporarily halted due to some technical changes being implemented at the bank side. Same feature will be resumed soon',
        startTime: null,
        endTime: null,
      },
      bulkTransfer: {
        enable: true,
        reason:
          'Dear Customer,\n <br>\n Bulk payment services have been temporarily halted due to some technical changes being implemented at the bank side. Same feature will be resumed soon',
        startTime: null,
        endTime: null,
      },
      pendingApproval: {
        enable: true,
        reason:
          'Dear Customer,\n <br>\n Bulk payment services have been temporarily halted due to some technical changes being implemented at the bank side. Same feature will be resumed soon',
        startTime: null,
        endTime: null,
      },
      directTax: {
        enable: true,
        reason:
          "Dear Customer,\n <br>Today's cut-off time for processing Direct Tax payments has passed. Please initiate your tax payment tomorrow.",
        startTime: '2024-11-07T16:00',
        endTime: '',
      },
      bulkDirectTax: {
        enable: true,
        reason:
          "Dear Customer,\n <br>Today's cut-off time for processing Direct Tax payments has passed. Please initiate your tax payment tomorrow.",
        startTime: '2024-11-07T16:00',
        endTime: '',
      },
      cDuty: {
        enable: true,
        reason:
          'Dear Users,\n<br>\nIcegate experiencing technical issues in Custom Duty Payments. ICEGATE Team is working to resolve the issue. The issue is expected to be resolved by today. inconvenience caused is deeply regretted.',
        startTime: null,
        endTime: null,
      },
      gst: {
        enable: true,
        reason:
          "Dear Customer,\n <br>Today's cut-off time for processing GST payments has passed. Please initiate your GST payment tomorrow.",
        startTime: '2024-12-22T16:00',
        endTime: '2024-12-23T01:00',
      },
      bbps: {
        enable: true,
        reason:
          'Dear Users,\n<br>\nSorry for the inconvenience,\n<br> BBPS service is temporarily shut down !. ',
        startTime: null,
        endTime: null,
      },
      customClearance: {
        enable: true,
        reason: null,
        startTime: null,
        endTime: null,
      },
      esic: {
        enable: true,
        reason:
          'Dear Customer,\n<br>Since today is last day, we are not accepting ESIC/PF payments anymore.\nWill resume from tomorrow.\n\nThank you for your cooperation.\n<br>\nRegards,\nVanghee',
        startTime: '',
        endTime: '',
      },
      pf: {
        enable: true,
        reason:
          'Dear Customer,\n<br>Since today is last day, we are not accepting ESIC/PF payments anymore.\nWill resume from tomorrow.\n\nThank you for your cooperation.\n<br>\nRegards,\nVanghee',
        startTime: '',
        endTime: null,
      },
    },
    charges: {
      gst: {
        charges: 41.3,
        disclaimer: [
          {
            message: 'test gst disclaimer',
            getUserAcceptance: true,
            acceptedOnDefault: false,
          },
          {
            message: null,
            getUserAcceptance: false,
            acceptedOnDefault: false,
          },
        ],
      },
      tax: {
        charges: 29.5,
        disclaimer: [
          {
            message: 'tax disclaimer',
            getUserAcceptance: false,
            acceptedOnDefault: false,
          },
        ],
      },
      cDuty: {
        charges: null,
        disclaimer: [
          {
            message: 'custom duty disclaimer',
            getUserAcceptance: true,
            acceptedOnDefault: false,
          },
          {
            message: 'custom duty disclaimer 2',
            getUserAcceptance: true,
            acceptedOnDefault: false,
          },
          {
            message: 'notes 1',
            getUserAcceptance: false,
            acceptedOnDefault: false,
          },
        ],
      },
      bulkUpload: {
        charges: 11.8,
        disclaimer: [
          {
            message: null,
            getUserAcceptance: false,
            acceptedOnDefault: false,
          },
        ],
      },
      creditCard: {
        charges: 11.8,
        disclaimer: [
          {
            message: null,
            getUserAcceptance: false,
            acceptedOnDefault: false,
          },
        ],
      },
    },
    notes: [
      'Cut-off timing for processing the statutory payment is 8am - 8pm. Payment will be processed on the next Bank working day.',
    ],
  },
  notes: [
    'We have introduced a processing fee for Bulk payments, The charges are Rs 10 plus taxes only. This is a flat charge irrespective of the number of lines or value.',
  ],
  prodEnv: {
    BASE_URL: 'https://vanghee.com/dcorpbnk2/',
    UTIL_URL: 'https://vangheeuat.com:2099/',
    DIGI_URL: 'https://vangheeuat.com/digi1/',
    ICE_URL: 'https://vangheeuat.com/vgnice/',
    GST_URL: 'https://vangheeuat.com/vgnerpgst/',
    BBPS_URL: 'https://vanghee.com/vgnbbps/',
    recaptchaSiteKey: '6LeL1CAkAAAAAF3nZbPoy0NkUnejogKWAXXfEDEl',
  },
  cubEnv: {
    BASE_URL: 'https://vanghee.com/dcorpbnk2/',
    UTIL_URL: 'https://vangheeuat.com:2099/',
    DIGI_URL: 'https://vangheeuat.com/digi1/',
    ICE_URL: 'https://vangheeuat.com/vgnice/',
    GST_URL: 'https://vangheeuat.com/vgnerpgst/',
    BBPS_URL: 'https://vanghee.com/vgnbbps/',
    recaptchaSiteKey: '6LeL1CAkAAAAAF3nZbPoy0NkUnejogKWAXXfEDEl',
  },
  uatEnv: {
    BASE_URL: 'https://vanghee.com/dcorpbnk2/',
    UTIL_URL: 'https://vangheeuat.com:2099/',
    DIGI_URL: 'https://vangheeuat.com/digi1/',
    ICE_URL: 'https://vangheeuat.com/vgnice/',
    GST_URL: 'https://vangheeuat.com/vgnerpgst/',
    BBPS_URL: 'https://vanghee.com/vgnbbps/',
    recaptchaSiteKey: '6LeL1CAkAAAAAF3nZbPoy0NkUnejogKWAXXfEDEl',
  },
};
