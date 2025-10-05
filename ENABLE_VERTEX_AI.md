# 🚨 Enable Vertex AI - Required!

**You're seeing this error:**
```
Requests to this API firebasevertexai.googleapis.com are blocked
API_KEY_SERVICE_BLOCKED
```

**This means:** Vertex AI is not enabled yet in your Firebase project.

---

## ✅ Solution (5 Minutes)

### Step 1: Go to Firebase Console

Open this URL in your browser:
```
https://console.firebase.google.com/project/digiport-dc/genai
```

Or manually:
1. Go to https://console.firebase.google.com/
2. Click on your project: **digiport-dc**
3. In left sidebar, click **Build**
4. Click **Vertex AI in Firebase** (may be under "More products")

---

### Step 2: Enable Vertex AI

You'll see one of these screens:

**Option A: "Get Started" button**
1. Click **Get Started**
2. Click **Continue** on the welcome screen
3. Accept terms if prompted
4. Wait 30 seconds for activation

**Option B: "Enable" button**
1. Click **Enable Vertex AI**
2. Accept terms
3. Wait 30 seconds

**Option C: Already enabled?**
- If you see models listed (Gemini 1.5 Flash, etc.)
- It's already enabled!
- Skip to Step 3

---

### Step 3: Verify Billing (Important!)

**Vertex AI requires billing to be enabled** (but has a generous free tier!)

1. In Firebase Console, click **⚙️ Project Settings** (top left)
2. Click **Usage and billing** tab
3. Check: Is **Blaze Plan** active?

**If NO (Spark Plan):**
1. Click **Modify plan**
2. Select **Blaze (Pay as you go)**
3. Add payment method
4. Click **Continue**

**Don't worry about costs:**
- Free tier: 15 requests/minute
- After that: $0.075 per 1M tokens
- Your actual cost: $5-20/month estimated
- You can set budget alerts

---

### Step 4: Wait & Refresh

1. **Wait 1-2 minutes** for changes to propagate
2. **Refresh your Digiport app**
3. **Try AI features again**

---

## 🧪 Test It Works

### Quick Test:

1. **Run your app:**
   ```bash
   npm start
   ```

2. **Click the AI chat icon** (bottom-right)

3. **Type:** "Hello"

4. **Expected:**
   - AI responds within 2-3 seconds
   - No errors in console
   - ✅ Success!

**Still getting errors?**
- Wait another minute
- Clear browser cache (Ctrl+Shift+R)
- Check Firebase Console shows "Vertex AI enabled"

---

## 💰 About Costs

### Free Tier:
- **15 requests per minute** - Free forever
- Perfect for testing
- Covers ~200 users/day with light usage

### Paid Usage (After free tier):
- **$0.075** per 1M input tokens
- **$0.30** per 1M output tokens

### Real-World Examples:
| Users | Monthly AI Calls | Estimated Cost |
|-------|------------------|----------------|
| 100   | 3,000            | $2-5           |
| 500   | 15,000           | $8-15          |
| 1,000 | 30,000           | $15-25         |
| 5,000 | 150,000          | $50-100        |

### Set a Budget Alert:
1. Go to Google Cloud Console
2. Billing → Budgets & alerts
3. Set alert at $20/month
4. Get email when approaching limit

---

## 🔍 Troubleshooting

### Error: "API_KEY_SERVICE_BLOCKED"
**Cause:** Vertex AI not enabled
**Solution:** Follow steps above

### Error: "Billing not enabled"
**Cause:** Project on Spark (free) plan
**Solution:** Upgrade to Blaze plan (see Step 3)

### Error: "Permission denied"
**Cause:** Account doesn't have permissions
**Solution:**
- Make sure you're logged in as project owner
- Or ask project owner to enable Vertex AI

### Error: "Quota exceeded"
**Cause:** Exceeded free tier limits
**Solution:**
- Wait 1 minute (quota resets)
- Or enable billing for unlimited access

### Still not working?
1. Check Firebase status: https://status.firebase.google.com/
2. Check Google Cloud status: https://status.cloud.google.com/
3. Try different browser
4. Clear cache completely
5. Wait 5 minutes and try again

---

## 📋 Checklist

Before AI features will work:

- [ ] Vertex AI enabled in Firebase Console
- [ ] Blaze (paid) plan activated
- [ ] Payment method added
- [ ] Waited 1-2 minutes for propagation
- [ ] Refreshed browser
- [ ] Tested chatbot - got response
- [ ] No errors in console

---

## 🎯 After It's Working

Once you see AI responding:

1. **Test all features:**
   - ✅ Chatbot
   - ✅ Document scanner
   - ✅ Auto-fill

2. **Check costs:**
   - Firebase Console → Vertex AI → Usage
   - Google Cloud Console → Billing

3. **Set budget alert:**
   - Recommended: $20-50/month

4. **Enjoy your AI-powered app!** 🎉

---

## 📚 References

- **Firebase Vertex AI Docs:** https://firebase.google.com/docs/vertex-ai/get-started
- **Gemini Pricing:** https://cloud.google.com/vertex-ai/pricing
- **Enable APIs Guide:** https://firebase.google.com/docs/vertex-ai/get-started#enable-apis

---

## ✅ Summary

**The error you're seeing is normal!**

It just means:
1. AI code is working ✅
2. Firebase connection is working ✅
3. Just need to flip the "Enable" switch in Firebase Console

**Takes 5 minutes, then everything works!**

---

**Once enabled, you'll have:**
- 🤖 24/7 AI chatbot
- 📸 Smart document scanner
- 📝 Auto-fill from ID photos
- ✨ The smartest passport system in Zambia!

**Go enable it now!** → https://console.firebase.google.com/project/digiport-dc/genai
