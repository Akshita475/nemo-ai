# Nemo AI

A simple Android personal finance tracker built for the Humanity Founders hackathon. Everything is stored locally on the phone using AsyncStorage, so there is no login screen or server wait when you open the app.

## Download & Demo

APK (`Nemo-AI.apk`, 71.5 MB) and 33s demo video (`Nemo-AI-Demo.mp4`):
https://drive.google.com/drive/folders/1g76I613HCFUDmaCmkycBr7xYD65KU3Oh

Note: Google Drive shows a "Can't scan file for viruses" popup because the APK is over its scan size limit. Just click Download anyway. On Android, allow installing from unknown sources if asked, and if Play Protect shows "App scan recommended", tap More details -> Install without scanning (or scan it).

## What's in this build

- Quick setup: paste a single line like `I am Akshita, income 55000, budget 32000` to auto-fill the form, or type the values manually
- Dashboard with net balance, income vs expenses, and a monthly budget progress bar
- Nemo card at the top that updates its message as your spending goes up
- Quick expense/income entry box with one-tap chips (Swiggy, Uber, freelance) and delete buttons in Recent Activity
- One-tap bank statement PDF import demo (loads 4 sample entries: salary, rent, food, travel) that updates the totals live
- Emergency Fund tracker with a `+₹1,000` button

## Tech stack

React Native, Expo, TypeScript, AsyncStorage

## Try the app

1. Install `Nemo-AI.apk` on your Android phone.
2. On the first screen, paste `I am Akshita, income 55000, budget 32000`, tap **Auto-Fill from Prompt**, then **Launch Nemo Dashboard**.
3. Tap **Import Bank Statement (PDF Demo)** once, try a quick-log chip, and tap **+₹1,000** under Emergency Fund to see the numbers and Nemo's card update.

## Run locally

```bash
npm install
npx expo start
