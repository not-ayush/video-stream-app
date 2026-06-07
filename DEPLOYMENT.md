# Deployment Guide

This guide walks you through deploying the VideoStream platform to HuggingFace Spaces and configuring all necessary components.

## Prerequisites

- HuggingFace account
- Firebase project with Auth and Firestore enabled
- Node.js and npm installed locally
- Git installed

## Step 1: Create HuggingFace Dataset Repositories

1. Go to https://huggingface.co/new-dataset
2. Create the **raw videos** repository:
   - Name: `videos-store-raw`
   - Visibility: **Private** (important!)
   - Click "Create dataset"
3. Create the **processed videos** repository:
   - Name: `videos-store-processed`
   - Visibility: **Public**
   - Click "Create dataset"

Note your repository paths: `datasets/{your-username}/videos-store-raw` and `datasets/{your-username}/videos-store-processed`

## Step 2: Get HuggingFace Access Token

1. Go to https://huggingface.co/settings/tokens
2. Click "New token"
3. Name: `videostream-write`
4. Role: **Write**
5. Click "Generate a token"
6. **Copy and save this token securely** - you'll need it for the Space configuration

## Step 3: Get Firebase Service Account Credentials

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to Project Settings (gear icon) → Service Accounts
4. Click "Generate New Private Key"
5. Click "Generate Key" to download the JSON file
6. **Keep this file secure** - it contains sensitive credentials

You'll need to minify this JSON to a single line for the environment variable:

```bash
# On Linux/Mac:
cat serviceAccount.json | jq -c

# Or manually remove all newlines and extra spaces
```

## Step 4: Deploy Video Processing Service to HuggingFace Space

### Option A: Deploy via Git (Recommended)

1. Create a new Space on HuggingFace:
   - Go to https://huggingface.co/new-space
   - Name: `video-processor`
   - License: Choose appropriate license
   - SDK: **Docker**
   - Click "Create Space"

2. Clone your new Space repository:

   ```bash
   git clone https://huggingface.co/spaces/{your-username}/video-processor
   cd video-processor
   ```

3. Copy the video processing service files:

   ```bash
   cp -r /path/to/videostream/video-processing-service/* .
   ```

4. Commit and push:

   ```bash
   git add .
   git commit -m "Initial commit: Video processing service"
   git push
   ```

5. Configure Space secrets (see Step 5)

### Option B: Deploy via Web Upload

1. Create the Space as in Option A
2. Use the "Files" tab to upload all files from `video-processing-service/`
3. Make sure to upload:
   - `Dockerfile`
   - `package.json`
   - `package-lock.json`
   - `tsconfig.json`
   - All files in `src/`

## Step 5: Configure HuggingFace Space Secrets

1. Go to your Space settings: `https://huggingface.co/spaces/{your-username}/video-processor/settings`
2. Scroll to "Repository secrets"
3. Add the following secrets:

| Secret Name                     | Value                                             |
| ------------------------------- | ------------------------------------------------- |
| `HF_TOKEN`                      | Your HuggingFace write token from Step 2          |
| `RAW_DATASET_REPO`              | `datasets/{your-username}/videos-store-raw`       |
| `PROCESSED_DATASET_REPO`        | `datasets/{your-username}/videos-store-processed` |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | The minified JSON from Step 3 (one line)          |

4. Click "Save" for each secret

## Step 6: Wait for Space to Build and Start

1. Go to your Space: `https://huggingface.co/spaces/{your-username}/video-processor`
2. Watch the build logs - it may take 5-10 minutes
3. Once running, you should see "Running" status
4. Note your Space URL: `https://{your-username}-video-processor.hf.space`

## Step 7: Configure Web Client

1. In the `video-web-client` directory, create `.env.local`:

   ```bash
   # URL of the video processing service on HuggingFace
   NEXT_PUBLIC_PROCESSOR_BASE_URL=https://{your-username}-video-processor.hf.space
   
   # Firebase Admin SDK service account (minified JSON on one line)
   FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"your-project-id",...}
   ```

2. Install dependencies:

   ```bash
   cd video-web-client
   npm install
   ```

3. Build and test locally:
   ```bash
   npm run dev
   ```
   Visit http://localhost:3000 to test

## Step 8: Deploy Web Client

You can deploy the Next.js web client to any platform that supports Next.js:

### Option A: Vercel (Recommended)

1. Install Vercel CLI:

   ```bash
   npm i -g vercel
   ```

2. Deploy:

   ```bash
   cd video-web-client
   vercel
   ```

3. Follow the prompts
4. Add environment variables in Vercel dashboard:
   - Go to your project settings → Environment Variables
   - Add `NEXT_PUBLIC_PROCESSOR_BASE_URL` (your HuggingFace Space URL)
   - Add `FIREBASE_SERVICE_ACCOUNT_JSON` (the minified JSON from Step 3)

### Option B: Other Platforms

- **Netlify**: Connect your Git repo and configure build settings, add env vars in site settings
- **Railway**: Deploy via Git integration, add env vars in project settings
- **Your own server**: Build with `npm run build` and serve with `npm start`

## Step 9: Test End-to-End

1. Open your deployed web client
2. Sign in with Google
3. Upload a small test video (< 10MB recommended for first test)
4. Monitor the following:
   - Browser console for upload/process responses
   - HuggingFace Space logs for processing activity
   - Firebase Firestore for video document updates
   - HuggingFace dataset repos for uploaded files

Expected flow:

1. Video uploads to raw repo → status shows in console
2. Processing starts → Firestore shows `status: processing`
3. Processing completes → Firestore shows `status: processed`
4. Raw file deleted from raw repo
5. Processed file visible in processed repo
6. Video playable on watch page

## Troubleshooting

### Space won't start

- Check build logs for errors
- Verify all secrets are set correctly
- Ensure `HF_TOKEN` has write permissions
- Check that dataset repos exist and are accessible

### Upload fails with 401

- Verify user is signed in
- Check Firebase Auth configuration
- Ensure `FIREBASE_SERVICE_ACCOUNT_JSON` is correct
- Check browser console for detailed error

### Processing fails

- Check Space logs for FFmpeg errors
- Verify video format is supported
- Check that both dataset repos are accessible with the HF token
- Ensure sufficient Space resources

### Video won't play

- Verify file exists in processed dataset repo
- Check that processed repo is public
- Verify URL construction in watch page
- Check browser network tab for 404 errors

### Raw files not deleted

- Check Space logs for delete errors
- Verify HF token has write permissions to raw repo
- May need to manually clean up via HuggingFace UI

## Monitoring and Logs

- **Space Logs**: `https://huggingface.co/spaces/{your-username}/video-processor/logs`
- **Firestore Console**: Check video documents for status
- **Dataset Repos**: Browse files via HuggingFace UI
- **Browser DevTools**: Network tab and console

## Security Checklist

- [ ] Raw dataset repo is set to Private
- [ ] Processed dataset repo is set to Public
- [ ] HF_TOKEN is stored as a Space secret (not in code)
- [ ] FIREBASE_SERVICE_ACCOUNT_JSON is stored as environment variable/secret
- [ ] Firebase Auth is properly configured

## Cost Considerations

### HuggingFace

- **Spaces**: Free tier available, may upgrade for better performance
- **Dataset Storage**: Free for reasonable use, check HF limits
- **Bandwidth**: Free tier generous, monitor usage

### Firebase

- **Firestore**: Free tier (50K reads/20K writes per day)
- **Auth**: Free for most use cases

## Next Steps

- Set up monitoring and alerts
- Implement error tracking (e.g., Sentry)
- Add video upload progress indicators
- Implement multiple quality levels
- Add video thumbnails
- Set up automated testing

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review HuggingFace Spaces documentation
3. Check Firebase documentation
4. Open an issue in the project repository

