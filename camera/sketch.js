let video;
let cameraSelect;
let port;
let reader;
let serialBuffer = "";
let lastSnapTime = 0;

function setup() {
  createCanvas(640, 480);

  cameraSelect = document.getElementById("cameraSelect");
  const connectBtn = document.getElementById("connectBtn");

  video = createCapture(VIDEO, () => {
    populateCameras();
  });
  video.size(640, 480);
  video.hide();

  if (cameraSelect) {
    cameraSelect.addEventListener("change", switchCamera);
  }
  if (connectBtn) {
    connectBtn.addEventListener("click", connectSerial);
  }
}

function draw() {
  background(0);
  if (video) {
    image(video, 0, 0, width, height);
  }
}

async function populateCameras() {
  if (!navigator.mediaDevices || !cameraSelect) return;
  const devices = await navigator.mediaDevices.enumerateDevices();
  const cams = devices.filter((d) => d.kind === "videoinput");

  cameraSelect.innerHTML = "";
  cams.forEach((cam, i) => {
    const opt = document.createElement("option");
    opt.value = cam.deviceId;
    opt.text = cam.label || `Camera ${i + 1}`;
    cameraSelect.appendChild(opt);
  });
}

function switchCamera() {
  const deviceId = cameraSelect.value;
  if (video) {
    video.remove();
  }
  video = createCapture({
    video: { deviceId: { exact: deviceId }, width: 640, height: 480 },
    audio: false,
  });
  video.hide();
}

async function connectSerial() {
  if (!("serial" in navigator)) {
    alert("Usa Chrome ou Edge.");
    return;
  }

  port = await navigator.serial.requestPort();
  await port.open({ baudRate: 9600 });

  const decoder = new TextDecoderStream();
  port.readable.pipeTo(decoder.writable);
  reader = decoder.readable.getReader();

  readSerialLoop();
}

async function readSerialLoop() {
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (!value) continue;

    serialBuffer += value;
    const lines = serialBuffer.split(/\r?\n/);
    serialBuffer = lines.pop();

    for (const line of lines) {
      if (line.trim() === "SNAP") {
        takePhoto();
      }
    }
  }
}

function takePhoto() {
  const now = millis();
  if (now - lastSnapTime < 1000) return;
  lastSnapTime = now;

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  saveCanvas(`snap_${stamp}`, "jpg");
}
