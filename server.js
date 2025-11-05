// --- IMPORTS ---
const express = require("express");
const path = require("path");
const bodyParser = require("body-parser");
const admin = require("firebase-admin");
const Web3 = require("web3").default; // ✅ Fix Web3 constructor

// --- FIREBASE ADMIN SETUP ---
const serviceAccount = require("./edupresence-16c2a-firebase-adminsdk-fbsvc-5ea6dff8e6");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

// --- WEB3 / GANACHE SETUP ---
const web3 = new Web3("http://127.0.0.1:7545");

// --- SMART CONTRACT SETUP ---
const contractABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "student", "type": "address" },
      { "indexed": false, "internalType": "string", "name": "faceHash", "type": "string" },
      { "indexed": false, "internalType": "uint256", "name": "date", "type": "uint256" }
    ],
    "name": "AttendanceMarked",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "student", "type": "address" },
      { "indexed": false, "internalType": "string", "name": "name", "type": "string" },
      { "indexed": false, "internalType": "string", "name": "rollNo", "type": "string" }
    ],
    "name": "StudentRegistered",
    "type": "event"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "studentAddress", "type": "address" },
      { "internalType": "string", "name": "name", "type": "string" },
      { "internalType": "string", "name": "rollNo", "type": "string" },
      { "internalType": "uint256", "name": "enrollmentYear", "type": "uint256" },
      { "internalType": "string", "name": "branch", "type": "string" },
      { "internalType": "string", "name": "school", "type": "string" }
    ],
    "name": "registerStudent",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  { "inputs": [], "name": "openSession", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [], "name": "closeSession", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  {
    "inputs": [
      { "internalType": "address", "name": "studentAddress", "type": "address" },
      { "internalType": "string", "name": "faceHash", "type": "string" }
    ],
    "name": "registerAttendance",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "studentAddress", "type": "address" }
    ],
    "name": "getStudentDetails",
    "outputs": [
      { "internalType": "string", "name": "", "type": "string" },
      { "internalType": "string", "name": "", "type": "string" },
      { "internalType": "uint256", "name": "", "type": "uint256" },
      { "internalType": "string", "name": "", "type": "string" },
      { "internalType": "string", "name": "", "type": "string" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "studentAddress", "type": "address" },
      { "internalType": "uint256", "name": "date", "type": "uint256" }
    ],
    "name": "getAttendance",
    "outputs": [
      { "internalType": "string", "name": "faceHash", "type": "string" },
      { "internalType": "uint256", "name": "timestamp", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  { "inputs": [], "name": "teacher", "outputs": [{ "internalType": "address", "name": "", "type": "address" }], "stateMutability": "view", "type": "function" },
  { "inputs": [], "name": "isSessionOpen", "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }], "stateMutability": "view", "type": "function" }
];

const contractAddress = "0xA8198ac0d880f401a7c0dD2ff9787588b2aE50FD"; // Replace with your deployed address
const contract = new web3.eth.Contract(contractABI, contractAddress);

// --- EXPRESS SETUP ---
const app = express();
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public"))); // serve HTML files

app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "student.html")));
app.get("/teacher", (req, res) => res.sendFile(path.join(__dirname, "public", "teacher.html")));

// --- SESSION STATE ---
let currentSession = null;
const DEMO_MODE = false; // set false for real location

// --- GEO DISTANCE FUNCTION ---
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth radius in meters
  const toRad = deg => deg * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// --- OPEN SESSION ROUTE ---
app.post("/openSession", async (req, res) => {
  try {
    let teacherLocation;

    if (DEMO_MODE) {
      teacherLocation = { lat: 19.0760, lng: 72.8777 }; // Mumbai for demo
      console.log("📍 Using hardcoded teacher location:", teacherLocation);
    } else {
      teacherLocation = req.body.location;
      console.log("📍 Teacher's real location:", teacherLocation);
    }

    // ✅ OPEN SESSION ON BLOCKCHAIN
    const accounts = await web3.eth.getAccounts();
    console.log(`👤 Opening session with account: ${accounts[0]}`);
    
    const result = await contract.methods.openSession()
      .send({ from: accounts[0], gas: 300000 });
    
    console.log("✅ Session opened on blockchain:", result.transactionHash);

    // Check if session is actually open
    const isSessionOpen = await contract.methods.isSessionOpen().call();
    console.log(`📖 Session status on blockchain: ${isSessionOpen}`);

    currentSession = {
      teacherLocation,
      isActive: true,
      openedAt: new Date(),
      txHash: result.transactionHash
    };

    res.json({ 
      success: true, 
      message: "Session opened successfully", 
      teacherLocation,
      txHash: result.transactionHash,
      sessionOpen: isSessionOpen
    });
  } catch (err) {
    console.error("❌ Error opening session:", err.message);
    res.status(500).json({ success: false, message: "Error opening session", error: err.message });
  }
});

// --- CLOSE SESSION ROUTE ---
app.post("/closeSession", async (req, res) => {
  try {
    const accounts = await web3.eth.getAccounts();
    const result = await contract.methods.closeSession()
      .send({ from: accounts[0], gas: 300000 });
    
    console.log("✅ Session closed on blockchain:", result.transactionHash);
    
    currentSession = null;
    
    res.json({ success: true, message: "Session closed successfully", txHash: result.transactionHash });
  } catch (err) {
    console.error("❌ Error closing session:", err.message);
    res.status(500).json({ success: false, message: "Error closing session", error: err.message });
  }
});

// --- CHECK SESSION STATUS ROUTE ---
app.get("/sessionStatus", async (req, res) => {
  try {
    const isSessionOpen = await contract.methods.isSessionOpen().call();
    const teacher = await contract.methods.teacher().call();
    
    res.json({
      success: true,
      isSessionOpen,
      teacher,
      currentSession: currentSession
    });
  } catch (err) {
    console.error("❌ Error checking session status:", err.message);
    res.status(500).json({ success: false, message: "Error checking session", error: err.message });
  }
});

app.post("/markAttendance", async (req, res) => {
  try {
    const { name, studentAddress, studentLocation } = req.body;

    if (!name || !studentAddress || !studentLocation) {
      return res.status(400).json({ success: false, message: "Missing name, studentAddress or location" });
    }

    console.log(`📨 Marking attendance for: ${name} (${studentAddress})`);

    // ✅ Check if session is open on BLOCKCHAIN (not just in memory)
    let isSessionOpen;
    try {
      isSessionOpen = await contract.methods.isSessionOpen().call();
      console.log(`📖 Blockchain session status: ${isSessionOpen}`);
    } catch (sessionError) {
      console.error("❌ Error checking blockchain session:", sessionError.message);
      return res.status(400).json({ success: false, message: "Error checking session status" });
    }

    if (!isSessionOpen) {
      return res.status(400).json({ success: false, message: "No active session. Ask teacher to open one." });
    }

    // ✅ Use teacher's location from current session or fallback
    let teacherLocation;
    if (currentSession && currentSession.teacherLocation) {
      teacherLocation = currentSession.teacherLocation;
    } else {
      teacherLocation = { lat: 19.0760, lng: 72.8777 }; // Fallback
      console.log("⚠️ Using fallback teacher location");
    }

    // Calculate distance
    const toRad = (x) => (x * Math.PI) / 180;
    const R = 6371; // km
    const dLat = toRad(studentLocation.lat - teacherLocation.lat);
    const dLon = toRad(studentLocation.lng - teacherLocation.lng);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(teacherLocation.lat)) * Math.cos(toRad(studentLocation.lat)) *
      Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c * 1000;

    console.log(`📍 Distance between teacher & student: ${distance.toFixed(2)} meters`);

    if (distance > 50) {
      console.log("🚫 Student is outside allowed range.");
      return res.status(403).json({ success: false, message: "You are too far from the teacher location." });
    }

    // ✅ Within range — mark attendance
    const accounts = await web3.eth.getAccounts();
    console.log(`👤 Using account for attendance: ${accounts[0]}`);
    
    const faceHash = name;

    // Check if student is registered first
    try {
      const studentDetails = await contract.methods.getStudentDetails(studentAddress).call();
      console.log(`✅ Student registered:`, studentDetails);
    } catch (regError) {
      console.error("❌ Student not registered:", regError.message);
      return res.status(400).json({ success: false, message: "Student not registered in the system" });
    }

    const result = await contract.methods.registerAttendance(studentAddress, faceHash)
      .send({ from: accounts[0], gas: 500000 });

    console.log("✅ Attendance marked on blockchain:", result.transactionHash);

    await db.collection("attendance").add({
      name,
      studentAddress,
      status: "Present",
      distance: distance.toFixed(2),
      timestamp: new Date().toISOString(),
      txHash: result.transactionHash
    });

    console.log(`✅ Attendance marked for ${name}`);
    res.json({ 
      success: true, 
      message: "Attendance marked successfully",
      txHash: result.transactionHash
    });

  } catch (err) {
    console.error("❌ Error marking attendance:", err);
    
    // More detailed error logging
    if (err.reason) {
      console.error("❌ Transaction reverted with reason:", err.reason);
    }
    if (err.data) {
      console.error("❌ Error data:", err.data);
    }
    
    res.status(500).json({ 
      success: false, 
      message: "Error marking attendance", 
      error: err.message,
      reason: err.reason 
    });
  }
});

// --- REGISTER STUDENT ROUTE ---
app.post("/registerStudent", async (req, res) => {
  try {
    const { studentAddress, name, rollNo, enrollmentYear, branch, school } = req.body;
    console.log(`📩 Received registration request for: ${studentAddress} ${name}`);

    const accounts = await web3.eth.getAccounts();

    const result = await contract.methods
      .registerStudent(studentAddress, name, rollNo, enrollmentYear, branch, school)
      .send({ from: accounts[0], gas: 3000000 });

    console.log("✅ Student registered:", result.transactionHash);
    res.json({ success: true, txHash: result.transactionHash });
  } catch (error) {
    console.error("❌ Error registering student:", error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- START SERVER ---
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});