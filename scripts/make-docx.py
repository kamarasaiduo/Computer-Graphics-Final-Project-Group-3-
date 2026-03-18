from docx import Document
from docx.shared import Pt


def add_heading(doc: Document, text: str, level: int = 1):
    p = doc.add_heading(text, level=level)
    return p


def add_para(doc: Document, text: str):
    return doc.add_paragraph(text)


def main():
    doc = Document()

    # Title page
    title = doc.add_paragraph()
    run = title.add_run("Computer Graphics Project Documentation\n")
    run.bold = True
    run.font.size = Pt(18)

    add_para(doc, "Project Title: Real-Time Gesture-Based Drawing App Using Webcam Input (WebGL + TensorFlow.js)")
    add_para(doc, "Submitted by: Group 3")
    add_para(doc, "Student Name: Saidu O. Kamara")
    add_para(doc, "ID Number: 7370")
    add_para(doc, "Department: Computer Science")
    add_para(doc, "Institution: University Name")
    add_para(doc, "Degree: Bachelor of Science (BSc) in Computer Science")
    add_para(doc, "Submission Date: March, 2026")

    doc.add_page_break()

    add_heading(doc, "Abstract", level=1)
    add_para(
        doc,
        "This project implements a real-time gesture-based drawing application that allows a user to draw "
        "on a digital canvas without touching a mouse or stylus. Webcam video is processed using TensorFlow.js "
        "hand landmark estimation. The index fingertip controls the brush position and a pinch gesture (thumb tip "
        "near index tip) acts as pen-down. Strokes are rendered in real time using WebGL. The system includes "
        "controls for brush size, color, clear, and pause/resume."
    )

    doc.add_page_break()

    add_heading(doc, "Chapter 1: Introduction", level=1)
    add_heading(doc, "1.1 Background of the Study", level=2)
    add_para(doc, "Computer graphics and machine learning enable natural user interfaces such as gesture control. "
                  "This project combines WebGL rendering with TensorFlow.js hand tracking to create a touchless drawing system.")
    add_heading(doc, "1.2 Problem Statement", level=2)
    add_para(doc, "Traditional digital drawing relies on physical input devices. The project addresses how to draw "
                  "in real time using only webcam-based hand gestures with acceptable responsiveness and visual quality.")
    add_heading(doc, "1.3 Aim of the Project", level=2)
    add_para(doc, "To design and implement a real-time gesture-based drawing application using webcam input, TensorFlow.js, and WebGL.")
    add_heading(doc, "1.4 Objectives of the Study", level=2)
    for obj in [
        "Detect hand landmarks from webcam input in real time.",
        "Track index fingertip position and map it to the drawing canvas.",
        "Use pinch gesture for pen-down/pen-up control.",
        "Render strokes efficiently with WebGL.",
        "Provide UI controls for brush size, color, clear, and pause."
    ]:
        doc.add_paragraph(obj, style="List Bullet")
    add_heading(doc, "1.5 Scope of the Study", level=2)
    add_para(doc, "Single-user, single webcam, one-hand tracking. 2D drawing on a WebGL canvas with basic controls.")
    add_heading(doc, "1.6 Significance of the Study", level=2)
    add_para(doc, "Demonstrates practical integration of computer graphics transformations and GPU rendering with real-time ML inference in the browser.")

    doc.add_page_break()

    add_heading(doc, "Chapter 2: Literature Review", level=1)
    add_heading(doc, "2.1 Introduction to Computer Graphics", level=2)
    add_para(doc, "Computer graphics generates and displays visual content. WebGL enables GPU-accelerated graphics in browsers via shaders and buffers.")
    add_heading(doc, "2.2 2D Computer Graphics", level=2)
    add_para(doc, "2D graphics uses primitives like points and lines. Interactive drawing often represents strokes as sequences of points or segments.")
    add_heading(doc, "2.3 3D Computer Graphics", level=2)
    add_para(doc, "3D concepts such as normalized device coordinates (NDC) and clip space are used by WebGL even for 2D applications.")
    add_heading(doc, "2.4 Graphics Transformations", level=2)
    add_para(doc, "This project uses coordinate transformations from video pixel coordinates to WebGL NDC coordinates for rendering.")
    add_para(doc, "Mirroring (selfie view): the preview is mirrored for intuitive interaction, so the x-coordinate is mirrored once before normalization.")

    doc.add_page_break()

    add_heading(doc, "Chapter 3: Methodology", level=1)
    add_heading(doc, "3.1 System Development Approach", level=2)
    add_para(doc, "An iterative approach was used: prototype camera + inference, implement rendering, integrate pinch gesture, then refine UI and performance.")
    add_heading(doc, "3.2 Tools and Technologies", level=2)
    for t in [
        "TypeScript + Vite",
        "TensorFlow.js and HandPose model",
        "WebGL2 for real-time rendering",
        "Browser APIs: getUserMedia(), requestAnimationFrame()"
    ]:
        doc.add_paragraph(t, style="List Bullet")
    add_heading(doc, "3.3 Data Representation", level=2)
    add_para(doc, "Landmarks are 21 keypoints per hand. Strokes are stored as a list of brush points: (x_ndc, y_ndc, color, size).")
    add_heading(doc, "3.4 Transformation Method", level=2)
    add_para(doc, "Index fingertip (x,y) pixels are mirrored in x, normalized by frame size, then mapped into NDC [-1,1] for WebGL rendering.")
    add_para(doc, "Performance: rendering runs each requestAnimationFrame; inference is performed when available, and interpolation fills gaps during fast motion.")

    doc.add_page_break()

    add_heading(doc, "Chapter 4: System Design", level=1)
    add_heading(doc, "4.1 System Architecture", level=2)
    add_para(doc, "Input (webcam) → Perception (TF.js hand landmarks) → Interaction (pinch + mapping) → Rendering (WebGL canvas + UI).")
    add_heading(doc, "4.2 System Flow", level=2)
    for s in [
        "User opens app and grants camera access.",
        "TensorFlow.js backend initializes and model loads.",
        "Each animation frame: estimate landmarks, detect pinch, mirror x, map fingertip to NDC, append points, render.",
        "User can clear/pause via UI."
    ]:
        doc.add_paragraph(s, style="List Number")
    add_heading(doc, "4.3 Use Case Diagram", level=2)
    add_para(doc, "Actor: User. Use cases: start app, allow camera, draw (pinch), change brush, clear canvas, pause/resume, show/hide video.")

    doc.add_page_break()

    add_heading(doc, "Chapter 5: Implementation", level=1)
    add_heading(doc, "5.1 Example Code for Drawing a 2D Shape", level=2)
    code = doc.add_paragraph()
    code_run = code.add_run("renderer.addPoint(ndcX, ndcY, [r,g,b,a], sizePx)\nrenderer.render()")
    code_run.font.name = "Consolas"
    code_run.font.size = Pt(10)

    doc.add_page_break()

    add_heading(doc, "Chapter 6: Results and Discussion", level=1)
    add_para(doc, "The system enables real-time drawing using pinch gestures. Rendering is smooth due to WebGL point sprites with blending; "
                  "performance depends on device speed and lighting conditions.")

    doc.add_page_break()

    add_heading(doc, "Chapter 7: Conclusion and Recommendations", level=1)
    add_heading(doc, "Conclusion", level=2)
    add_para(doc, "A browser-based gesture drawing app was implemented using TensorFlow.js for hand tracking and WebGL for rendering.")
    add_heading(doc, "Recommendations", level=2)
    for r in [
        "Add undo/redo and export (PNG).",
        "Use newer hand landmark models for improved speed/accuracy.",
        "Render continuous polylines for smoother thick strokes."
    ]:
        doc.add_paragraph(r, style="List Bullet")

    add_heading(doc, "References", level=1)
    for ref in [
        "TensorFlow.js: https://www.tensorflow.org/js",
        "HandPose model: https://github.com/tensorflow/tfjs-models/tree/master/handpose",
        "Khronos WebGL: https://www.khronos.org/webgl/"
    ]:
        doc.add_paragraph(ref, style="List Bullet")

    add_heading(doc, "Appendices", level=1)
    add_para(doc, "Appendix A – Source Code: included in project folder.")
    add_para(doc, "Appendix B – Screenshots: add screenshots after running the app.")
    add_para(doc, "Appendix C – Mathematical Calculations: mirroring, NDC mapping, and pinch distance threshold.")

    out_path = "docs/Computer_Graphics_Project_Documentation.docx"
    doc.save(out_path)
    print(f"Wrote {out_path}")


if __name__ == "__main__":
    main()

