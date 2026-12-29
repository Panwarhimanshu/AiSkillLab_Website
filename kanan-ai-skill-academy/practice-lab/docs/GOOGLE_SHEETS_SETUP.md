# Set up real Google Sheets

Done once, by whoever runs the server. It works with `npm run demo`; Supabase is not needed.

1. Open https://console.cloud.google.com/ and create a project.
2. Turn on the **Google Sheets API** for it.
3. In **Google Auth Platform**, choose External and add each student's Google account under test users.
4. Create a client of type **Web application**. Add this redirect URI exactly:
   `http://127.0.0.1:4000/v1/oauth/google/callback`
5. In `.env`, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. Do not share the secret.
6. Restart the server. In the lab, open **Connections** and choose **Connect Google**.

## What students get

Starting an activity with **Google Sheets** creates a file in the student's own Drive:

- **Practice** tab: the instructor's data. Students work here.
- **Tasks** tab: what to do, plus status, what to fix and hints, updated by the lab.

The lab reads the file about every 5 seconds. It can only open files it created (`drive.file` permission).

## Good to know

- While the Google project is in testing mode, students usually need to reconnect after 7 days.
- The Google connection is saved, encrypted, on this computer and survives a restart.
- With Supabase, make someone an instructor with `npm run admin -- instructor <USER_UUID> on`.
