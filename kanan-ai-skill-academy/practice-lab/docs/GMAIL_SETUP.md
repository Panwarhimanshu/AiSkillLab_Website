# Real Gmail for test accounts

Use a spare Gmail account with no private email. Do not use this with students' personal accounts.

1. In Google Cloud, turn on the **Gmail API** in the same project as the Sheets API.
2. Under **Google Auth Platform > Audience**, add the spare account as a test user.
3. If Google asks, add these under **Data Access**: `gmail.readonly` and `gmail.insert`.
4. In the lab, open **Connections**, tick the test account box, and choose **Connect Gmail**. Tick both boxes on Google's page.

The redirect URI is the same one used for Google Sheets.

## What happens

- Starting **Email essentials** with **Real Gmail** adds seven practice emails to that inbox.
- The lab checks every 5 seconds. Results and hints appear in the lab.
- Gmail reports that sent emails could not be delivered. The practice addresses are reserved and do not exist, so nobody receives them.

## What the lab can do

| | |
|---|---|
| Google permission | Read all mail in the account, and add emails |
| What the lab actually reads | The seven practice emails, sent emails that match the practice addresses or subject, and label names |
| Not possible with this permission | Sending, changing or deleting mail |
| Stored | The address and access token, encrypted; practice email IDs. No email text. |

## Clean up

The lab cannot delete the practice emails. In Gmail, search for this and delete the results:

    from:(academy.example OR mailbox-verify.example OR citypower.example OR dailydeals.example)

Disconnecting Gmail can also disconnect Google Sheets if both use the same Google account.
Access normally expires after 7 days while the Google project is in testing mode. Opening this to everyone needs Google's security review.
