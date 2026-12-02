# flutter_mobile

## Backend connection

Start the Express backend before running the app. It listens on port `5000`
and serves the API under `/api`. The same Flutter app targets Android and web.

- For local web development, the default is the browser's host name with port
  `5000`; add the web app's origin to backend `CORS_ORIGINS`.
- The Android Studio emulator uses `10.0.2.2:5000` to reach the host computer.
- For a physical phone, configure the computer's LAN address:

```sh
flutter run --dart-define=API_BASE_URL=http://192.168.1.25:5000/api
```

Replace the example address with the computer's reachable IP. The phone and
computer must be on the same network, and the computer firewall must allow
connections to port `5000`. Use an HTTPS `API_BASE_URL` when serving the web app
over HTTPS to avoid browser mixed-content restrictions.

The API URL can also be updated in **Dashboard → Akun & koneksi**. The app
accepts either a server URL (for example `http://192.168.1.25:5000`) or a full
API URL ending in `/api`. For a deployed web app, configure the backend URL at
build time:

```powershell
flutter build web --dart-define=API_BASE_URL=https://api.example.com/api
```

The backend must allow the deployed website origin in `CORS_ORIGINS`.

Owners can bootstrap the first owner account from the login page, then manage
owner/cashier accounts under **Akun & koneksi → Kelola pengguna**. Regular
registration always creates a cashier account.
