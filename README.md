## GestureDraw (Group 3 Final Project)

**Topic**: Real-time gesture-based drawing app using webcam input (**WebGL + TensorFlow.js**)

### GitHub link (replace with your repo)

- `https://github.com/<your-username>/gesture-draw`

### How to run (local)

1. Install Node.js (you already have it).
2. In this folder:

```bash
npm install
npm run dev
```

3. Open the local URL shown in the terminal.
4. Allow camera access.

### How to use

- **Draw**: pinch thumb + index finger, then move your index finger.
- **Lift pen**: release the pinch.
- **Controls**: brush size, color, show/hide video, clear, pause/resume.

### Troubleshooting

- **No drawing appears**:
  - Ensure you **pinch thumb + index** until they are close.
  - Improve lighting and keep your hand inside the camera frame.
  - Try **Google Chrome** or **Microsoft Edge** (best WebGL + webcam support).
- **Drawing is mirrored / offset**:
  - The preview video is intentionally mirrored (selfie view). The app mirrors the tracking coordinates once so the brush matches what you see.

### Files you will submit

- **Source code**: upload this folder to GitHub and paste the link above.
- **Documentation**: `docs/Computer_Graphics_Project_Documentation.docx` (also included as `.md`)
- **PowerPoint**: `docs/GestureDraw_Presentation.pptx`

### Submission note (per course instruction)

- Submit documentation during the exam date.
- Submit PowerPoint **one day before** the exam.
- Submit this README with your **GitHub link** one day before the exam.
- Submit to email: `abkamara@unimak.edu.sl`

