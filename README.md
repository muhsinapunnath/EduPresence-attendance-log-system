# EduPresence Attendance Log System

EduPresence Attendance Log System is a web-based platform for secure, real-time attendance management in educational environments. It leverages modern APIs and technologies to enable contactless, geofenced attendance through facial recognition. The system provides dedicated dashboards for both students and teachers, supports smart contract-based logging via Ganache blockchain, and integrates with Firebase for data storage.

## ✨ Features

- **Face Recognition:** Uses [face-api.js](https://github.com/justadudewhohacks/face-api.js) for accurate student identity verification.
- **Geolocation:** Proximity checks with Google Geolocation APIs to prevent attendance fraud.
- **MediaDevices API:** Direct browser access to camera for face verification.
- **Blockchain Integration:** Smart contract-based attendance logging (Ganache + Solidity).
- **Firebase Database:** Real-time data synchronization and storage.
- **Student/Teacher Dashboards:** Role-based portals for attendance management and overview.
- **Demo Mode:** Switch between real and simulated teacher location for seamless demonstrations.

## 🧑‍💻 Technology Stack

- **Frontend:** HTML, JavaScript
- **Backend:** Node.js, Express.js
- **Smart Contracts:** Solidity, Truffle, Ganache
- **Database:** Firebase Realtime Database
- **APIs/Libraries:** face-api.js, Geolocation API, MediaDevices API

## ⚙️ Setup & Installation

> **Important — Demo mode behavior:**
> The server normally fetches the *real* location of the faculty at runtime. For demonstration/testing, you can enable **DEMO_MODE** to override the fetched location and use a fake location (Mumbai).
>
> * `DEMO_MODE = false` → uses the real faculty location fetched by the server.
> * `DEMO_MODE = true`  → overrides with a pre-set demo location (Mumbai: `latitude: 19.0760`, `longitude: 72.8777`).
>   Change the flag in `server.js` (or the config file where it is defined) and restart the server to apply.

### 1️⃣ Prerequisites

Install the following if you haven't already:

* [Node.js](https://nodejs.org/)
* [Ganache](https://trufflesuite.com/ganache/)
* [Truffle](https://trufflesuite.com/docs/truffle/)
* [Git](https://git-scm.com/)
* A [Firebase](https://firebase.google.com/) account + Realtime Database

---

### 2️⃣ Clone the repository

```bash
git clone https://github.com/muhsinapunnath/EduPresence-attendance-log-system.git
cd EduPresence-attendance-log-system
```

---

### 3️⃣ Install dependencies

```bash
npm install
```

---

### 4️⃣ Start Ganache (local blockchain)

1. Open **Ganache GUI**.
2. Create a new workspace or Quickstart.
3. If you use Truffle, point the workspace to your `truffle-config.js`.
4. Note the RPC URL (usually `http://127.0.0.1:7545`) — you’ll use this in `truffle-config.js` or your server config.

---

### 5️⃣ Compile & migrate smart contracts

From project root:

```bash
truffle compile
truffle migrate --network development
```

(Use `--network` only if you configured networks in `truffle-config.js`.)

---

### 6️⃣ Configure Firebase

#### Create Firebase project & get config

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Create a new project.
3. Under **Build → Realtime Database**, create a database (choose test mode for initial dev).
4. In **Project Settings → SDK Setup & Config**, copy the firebase config object.

#### Add Firebase config to the project

Create/modify `public/firebaseConfig.js` (or the file your app expects) and paste the config:

```js
// public/firebaseConfig.js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();
```

---

### 7️⃣ Demo Mode: REAL vs FAKE faculty location (exact instructions)

Open `server.js` (or the config module where demo flag & teacher location are handled). You should see logic similar to:

```js
// server.js (example snippet)

// Flag to toggle demo/fake location
const DEMO_MODE = false; // <-- set to true to enable fake Mumbai location

// Real faculty location will be fetched at runtime (e.g., via an API or teacher's client)
let facultyLocation = {
  latitude: null,
  longitude: null
};

// Example function: fetch real location (this can be from teacher client or DB)
async function fetchFacultyLocationFromClient() {
  // implementation that obtains actual coordinates
  // e.g., from a teacher's browser POST or stored DB value
  return { latitude: realLat, longitude: realLng };
}

async function getEffectiveFacultyLocation() {
  if (!DEMO_MODE) {
    // Use the real faculty location
    facultyLocation = await fetchFacultyLocationFromClient();
    return facultyLocation;
  } else {
    // DEMO mode: override with Mumbai coordinates
    return { latitude: 19.0760, longitude: 72.8777 }; // Mumbai demo location
  }
}
```

**How to use/demo:**

1. To demonstrate with the fake Mumbai location, set:

   ```js
   const DEMO_MODE = true;
   ```
2. To use the faculty’s actual runtime location, set:

   ```js
   const DEMO_MODE = false;
   ```
3. Save `server.js` and **restart** the server:

   ```bash
   node server.js
   ```
4. Now the proximity/geofence checks will use the overridden Mumbai coordinates when `DEMO_MODE` is `true`.

**Note:** If your code places the flag in a config file (e.g., `config.js` or `.env` accessed via `process.env.DEMO_MODE`), update the corresponding file instead. Example using `.env`:

```
DEMO_MODE=true
DEMO_LAT=19.0760
DEMO_LNG=72.8777
```

and read these in `server.js`:

```js
const DEMO_MODE = process.env.DEMO_MODE === 'true';
const DEMO_LAT = parseFloat(process.env.DEMO_LAT) || 19.0760;
const DEMO_LNG = parseFloat(process.env.DEMO_LNG) || 72.8777;
```

---

### 8️⃣ Start the app

```bash
node server.js
```

Open:

```
http://localhost:5000
```

---

## 👩‍🏫 Changing Teacher’s Location (permanent update)

If you want to change the teacher’s **real** stored location (not demo override):

* If teacher location is stored in Firebase, update the teacher’s location node (either via the teacher dashboard or directly in Firebase Console).
* If teacher location is sent by the teacher’s browser at login, change the values in that client and re-login.
* For quick manual testing, you can change the demo coordinates in `server.js` or `.env` as shown above.

---

## 🔁 How attendance verification uses these values

* The server uses `getEffectiveFacultyLocation()` to get a pair of coordinates.
* Student location is obtained from the browser Geolocation API.
* Distance is computed (Haversine or similar).
* If the distance ≤ allowed radius (e.g., `50m`) and face recognition passes → attendance is accepted and written to Firebase + optionally to smart contract.

---

## ✅ Quick checklist before demo

* [ ] Ganache running and contracts migrated
* [ ] Firebase config present in `public/firebaseConfig.js`
* [ ] `server.js` DEMO_MODE set to desired value
* [ ] Server restarted after any config change
* [ ] Labeled face images in `/public/Labeled-images` for recognition testing

---

## 🌐 Repository Language Composition

- **HTML:** 63.3%
- **JavaScript:** 30.1%
- **Solidity:** 6.6%

---

## 📄 License

[Specify your license here, e.g., MIT, Apache 2.0]

---

## 🙏 Acknowledgements

- [face-api.js](https://github.com/justadudewhohacks/face-api.js)
- [Ganache](https://trufflesuite.com/ganache/)
- All contributors and open source tools

---

_For questions/support, open an issue at [GitHub Issues](https://github.com/muhsinapunnath/EduPresence-attendance-log-system/issues)._
