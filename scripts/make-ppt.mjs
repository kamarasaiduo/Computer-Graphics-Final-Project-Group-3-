import pptxgen from "pptxgenjs";

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "Saidu O. Kamara (Group 3)";

function addTitleSlide() {
  const slide = pptx.addSlide();
  slide.background = { color: "0B1020" };
  slide.addText("GestureDraw", {
    x: 0.6,
    y: 1.4,
    w: 12.0,
    h: 1.0,
    fontFace: "Segoe UI",
    fontSize: 44,
    bold: true,
    color: "FFFFFF",
  });
  slide.addText("Real-time gesture-based drawing (WebGL + TensorFlow.js)", {
    x: 0.6,
    y: 2.3,
    w: 12.0,
    h: 0.6,
    fontFace: "Segoe UI",
    fontSize: 20,
    color: "CBD5E1",
  });
  slide.addText("Computer Graphics — Final Project (Group 3)\nStudent: Saidu O. Kamara (ID: 7370)\nMarch 2026", {
    x: 0.6,
    y: 4.8,
    w: 12.0,
    h: 1.2,
    fontFace: "Segoe UI",
    fontSize: 16,
    color: "94A3B8",
  });
}

function addAgenda() {
  const slide = pptx.addSlide();
  slide.background = { color: "0B1020" };
  slide.addText("Agenda", { x: 0.6, y: 0.6, w: 12, h: 0.6, fontSize: 32, bold: true, color: "FFFFFF" });
  slide.addText(
    [
      "• Problem & Aim",
      "• Objectives & Scope",
      "• Methodology (Webcam + ML + WebGL)",
      "• System Architecture & Flow",
      "• Implementation Highlights",
      "• Results & Discussion",
      "• Conclusion & Recommendations",
    ].join("\n"),
    { x: 0.8, y: 1.5, w: 12, h: 5.0, fontSize: 18, color: "CBD5E1", fontFace: "Segoe UI" }
  );
}

function addBullets(title, bullets) {
  const slide = pptx.addSlide();
  slide.background = { color: "0B1020" };
  slide.addText(title, { x: 0.6, y: 0.6, w: 12, h: 0.6, fontSize: 30, bold: true, color: "FFFFFF" });
  slide.addText(bullets.map((b) => `• ${b}`).join("\n"), {
    x: 0.8,
    y: 1.5,
    w: 12,
    h: 5.5,
    fontSize: 18,
    color: "CBD5E1",
    fontFace: "Segoe UI",
  });
}

function addDemoSlide() {
  const slide = pptx.addSlide();
  slide.background = { color: "0B1020" };
  slide.addText("Demo (How it works)", { x: 0.6, y: 0.6, w: 12, h: 0.6, fontSize: 30, bold: true, color: "FFFFFF" });
  slide.addText(
    [
      "1) Allow camera access",
      "2) Model estimates hand landmarks each frame",
      "3) Index fingertip controls the cursor",
      "4) Pinch (thumb + index) = pen down",
      "5) Release pinch = pen up",
      "6) WebGL renders brush points with blending",
    ].join("\n"),
    { x: 0.8, y: 1.5, w: 12.0, h: 5.4, fontSize: 18, color: "CBD5E1", fontFace: "Segoe UI" }
  );
}

addTitleSlide();
addAgenda();
addBullets("Problem Statement", [
  "Digital drawing often needs mouse/stylus/tablet hardware",
  "We want touchless drawing using only a webcam",
  "Must be responsive and visually smooth in real time",
]);
addBullets("Aim & Objectives", [
  "Aim: build a real-time gesture-based drawing app in the browser",
  "Detect hand landmarks using TensorFlow.js",
  "Use pinch gesture to control drawing (pen down/up)",
  "Render strokes efficiently with WebGL",
]);
addBullets("Scope", [
  "Single user, single webcam",
  "One-hand tracking (index + thumb pinch)",
  "2D drawing rendered on WebGL canvas",
  "Basic controls: brush size, color, clear, pause, show video",
]);
addBullets("Architecture", [
  "Input: webcam video stream",
  "Perception: TF.js + HandPose landmarks",
  "Interaction: pinch detection + coordinate mapping",
  "Rendering: WebGL point-sprite brush + UI controls",
]);
addBullets("Implementation Highlights", [
  "Coordinate mapping: video pixels → normalized → NDC (-1..1)",
  "Selfie mirroring: preview is mirrored; we mirror X once so brush matches view",
  "Smoothing: interpolate points between frames for fast motion",
  "WebGL: draw many brush points as alpha-blended circles",
]);
addDemoSlide();
addBullets("Key Technical Lessons", [
  "Coordinate consistency is critical: webcam space ≠ NDC space",
  "Mirroring must be applied exactly once (avoid double-flip)",
  "Avoid drawing from stale positions when the hand leaves the frame",
]);
addBullets("Results & Discussion", [
  "Drawing works in real time with intuitive pinch control",
  "Best performance under good lighting and clear hand visibility",
  "Inference cost can lower FPS on weaker devices",
]);
addBullets("Conclusion & Recommendations", [
  "Successfully integrates ML hand tracking with WebGL rendering",
  "Future: add undo/redo, export PNG, better polyline strokes",
  "Consider newer hand detectors for speed/accuracy improvements",
]);

await pptx.writeFile({ fileName: "docs/GestureDraw_Presentation.pptx" });
console.log("Wrote docs/GestureDraw_Presentation.pptx");

