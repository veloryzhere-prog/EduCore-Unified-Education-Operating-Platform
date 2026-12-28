# Student profile photo setup

Apply supabase/student-profile-storage.sql to the EduCore Supabase project before enabling photo uploads. It creates a public read bucket limited to 3 MB JPEG, PNG and WebP files. Authenticated writes are restricted to the user's own UID folder. The profile photo URL is stored in the signed-in user's Auth metadata.

Mobile-number verification is not implemented by this setup. An email OTP confirms access to the registered email, not possession of the mobile SIM. Genuine mobile ownership verification requires a separate SMS or voice OTP sent to the entered number, with a supported provider configured.
