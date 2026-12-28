/* ============================================================
   NEW ZEALAND PORTAL — the only file to edit when setting up.
   Loaded by the staff portal (index.html) and the donor form (zholi.html).
   ============================================================ */
window.PORTAL = {
  // Supabase → Settings → API Keys (the NEW New Zealand project — never the Australian one)
  SUPABASE_URL:      "https://tapgnzcynaicfpcxqpsw.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRhcGduemN5bmFpY2ZwY3hxcHN3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0MjMyMzcsImV4cCI6MjExMzk5OTIzN30.P6DZV3QhLJboeL7iRzpUkItpOZ_wgUs0R9AociguAsM",          // the "publishable" key (sb_publishable_...); safe to show in a web page

  // The addresses people use, without a slash at the end
  PORTAL_ADDRESS: "https://reports.bapsanz.org.au/nz/jholi",   // staff portal (login emails link here)
  DONOR_ADDRESS:  "https://jholi.bapsanz.org.au/nz",             // donor form

  // What staff call the NZ receipting system (shown on the "Sent to NZ system" page)
  RECEIPT_SYSTEM: "the NZ system"
};
