/* ============================================================
   NEW ZEALAND PORTAL — the only file to edit when setting up.
   Loaded by the staff portal (index.html) and the donor form (zholi.html).
   ============================================================ */
window.PORTAL = {
  // Supabase → Settings → API Keys (the NEW New Zealand project — never the Australian one)
  SUPABASE_URL:      "https://YOUR-PROJECT.supabase.co",
  SUPABASE_ANON_KEY: "YOUR-ANON-KEY",          // the "publishable" key (sb_publishable_...); safe to show in a web page

  // The addresses people use, without a slash at the end
  PORTAL_ADDRESS: "https://reports.bapsanz.org.au/nz/jholi",   // staff portal (login emails link here)
  DONOR_ADDRESS:  "https://jholi.bapsanz.org.au/nz",             // donor form

  // What staff call the NZ receipting system (shown on the "Sent to NZ system" page)
  RECEIPT_SYSTEM: "the NZ system"
};
