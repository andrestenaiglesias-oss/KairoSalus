const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

// The Kairo Salus brand assets, uploaded to public storage.
export const KAIRO_MARK =
  "https://db.app/api/apps/6b0ac998360bd97e994860d2/files/mp/public/6b0ac998360bd97e994860d2/bd02e0b1ab9c96c5030bdc09cd050d01_kairo-mark.png";

export const KAIRO_LOGO =
  "https://db.app/api/apps/6b0ac998360bd97e994860d2/files/mp/public/6b0ac998360bd97e994860d2/c60fc9d23e0902d1dbd21742826ddade_kairo-logo.png";