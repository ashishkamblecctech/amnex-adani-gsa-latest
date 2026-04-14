export const environment = {
  KENDO_UI_LICENSE:
    'eyJhbGciOiJSUzI1NiIsInR5cCI6IkxJQyJ9.eyJwcm9kdWN0cyI6W3sidHJpYWwiOmZhbHNlLCJjb2RlIjoiS0VORE9VSVJFQUNUIiwibGljZW5zZUV4cGlyYXRpb25EYXRlIjoxNzM5ODYxMDkzfSx7InRyaWFsIjpmYWxzZSwiY29kZSI6IktFTkRPVUlDT01QTEVURSIsImxpY2Vuc2VFeHBpcmF0aW9uRGF0ZSI6MTczOTg2MTA5M30seyJ0cmlhbCI6ZmFsc2UsImNvZGUiOiJLRU5ET1VJVlVFIiwibGljZW5zZUV4cGlyYXRpb25EYXRlIjoxNzM5ODYxMDkzfSx7InRyaWFsIjpmYWxzZSwiY29kZSI6IktFTkRPVUlBTkdVTEFSIiwibGljZW5zZUV4cGlyYXRpb25EYXRlIjoxNzM5ODYxMDkzfV0sImludGVncml0eSI6Iko4cDBhblZXVzE5XC9UYnViN3pESnJvam1Zblk9IiwibGljZW5zZUhvbGRlciI6ImFydmluZEBhbW5leC5jb20iLCJpYXQiOjE3MDkxOTA2MjYsImF1ZCI6Im1hdWxpa0BhbW5leC5jb20iLCJ1c2VySWQiOiJkZTk4NWU5OS1kOTE4LTQ3YmMtODA3MC1hYTlmZmIyMTUwNGQifQ.QMFdhyXCmhsmSlX-i_DVbsrmIDbGMa5np6ioPgP53KwJHC8CKz7lzH0GBxxp_qS-Icws0vsPyUKX3tGiCE7_tWM41Q9xZRWJ-UZrlv2VBpS76tCTdEw_wVOY65ovcCCJPbiXEmac5arg0MQ5_RpIfMKOXhN3rvpYx0E-sbYXg3jHOuqq8es5DyXFbF293tsO3NlqKY8CVrns1kPaoWIaOwLtcl5ZIZg5da6WhOuSYmDHDTVdmxQV4Oj6kJCdFVhVba_xIdQbyqr3RtpLJkdECSLddcrRPPPr5Gd4fq1apaZHluoCd9BYc5ZjE0GVYXSfkUOtdXS_vuot-pleT9KBJg',

  PrivateKey: 'ProdPrivateKey12345678901234567890',
  SecrateKey: 'ProdSecretKeyAbcdef',

  // BACKUP ORIGINAL URL - NOT IN USE
  // baseUrl: 'http://10.195.202.121:9090/adanigsa',
  // serviceUrl: 'https://achgisapp.adani.com/agserver/rest/services/Gati_Shakti/Gatishakti_2/MapServer/',
  // serviceUrl3d: 'https://achgisapp.adani.com/agserver/rest/services/Hosted/',
  // serviceUrl: 'https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/',

  //local
  baseUrl: 'http://192.168.80.133:9090/adanigsa',
  serviceUrl: 'https://achgisapp.adani.com/agserver/rest/services/',
  serviceUrl3d: 'https://gatishaktiadani-agel.adani.com/server/rest/services/Hosted/',

  // UAT- Adani
  // baseUrl: 'https://gatishakti-uat.adani.com/gatishakti',
  // serviceUrl: 'https://gatishaktiadani-agel.adani.com/server/rest/services/',
  // serviceUrl3d: 'https://gatishaktiadani-agel.adani.com/server/rest/services/Hosted/',
  
  // Production - Adani
  // baseUrl: 'https://gatishakti.adani.com/gatishakti',
  // serviceUrl: 'https://gatishaktiadani-agel.adani.com/server/rest/services/',
  // serviceUrl3d: 'https://gatishaktiadani-agel.adani.com/server/rest/services/Hosted/',

  // Production - Adani Old URL
  // serviceUrl: 'https://achgisapp.adani.com/agserver/rest/services/',
  // serviceUrl3d: 'https://achgisapp.adani.com/agserver/rest/services/Hosted/',
  // serviceUrl3dAgel: 'https://gatishaktiadani-agel.adani.com/server/rest/services/Hosted/',

  //Ortho and Mono Image -- NOT CHANGED
  ImageUrl: 'https://gatishaktiadani-agel.adani.com/server/rest/services/Gati_Shakti/',
  //ImageUrl: 'https://achgisapp.adani.com/agserver/rest/services/Gati_Shakti/',
  externalServiceUrl: 'https://spectator.amnex.com/gatishakti',
  orthoImageUrl: 'https://achgisapp.adani.com/agserver/rest/services/Gati_Shakti/Viz_Port_Ortho_Image/MapServer',
  monoImageUrl: 'https://achgisapp.adani.com/agserver/rest/services/Gati_Shakti/Viz_Port_Mono_image/MapServer',
  khavdaOrthoImageUrl: 'https://gatishaktiadani-agel.adani.com/server/rest/services/Gati_Shakti/KP_Ortho/MapServer',
  indianStateBoundaries:"https://achgisapp.adani.com/agserver/rest/services/TEST/IndiaStatesBoundary/MapServer",

  machinaryApiUrl: 'https://locohe.remotemonitor.in/api/',
  energyicApiUrl: 'https://api.agel.adani.digital/',
  torApiUrl: 'https://torapis.tor-iot.com/',

  //MIS-Dashboard Graph
  service_accessible: true,
  performance_service: false,
  is_arcgis_service_authentication: false,
  service_referer: /https:\/\/achgisapp\.adani\.com\//
};