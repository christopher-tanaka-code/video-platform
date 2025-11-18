from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import shutil
import subprocess
from pathlib import Path
import cv2
import uuid
from typing import Optional

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("./uploads")
PROCESSED_DIR = Path("./processed")
THUMBNAILS_DIR = Path("./thumbnails")

for dir in [UPLOAD_DIR, PROCESSED_DIR, THUMBNAILS_DIR]:
    dir.mkdir(exist_ok=True)


@app.get("/")
def root():
    return {"status": "running"}

@app.post("/upload")
async def upload_video(file: UploadFile = File(...)):
    if not file.content_type.startswith('video/'):
        raise HTTPException(400, "Not a video file")

    file_id = str(uuid.uuid4())
    ext = Path(file.filename).suffix
    upload_path = UPLOAD_DIR / f"{file_id}{ext}"

    with open(upload_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    metadata = get_video_metadata(str(upload_path))

    return {
        "file_id": file_id,
        "filename": file.filename,
        "metadata": metadata
    }


@app.post("/process/{file_id}")
async def process_video(
    file_id: str,
    generate_thumbnail: bool = True,
    transcode: bool = False,
    target_quality: str = "720p"
):
    upload_files = list(UPLOAD_DIR.glob(f"{file_id}.*"))
    if not upload_files:
        raise HTTPException(404, "Video not found")

    upload_path = upload_files[0]
    results = {}

    if generate_thumbnail:
        results["thumbnail"] = str(generate_video_thumbnail(str(upload_path), file_id))

    if transcode:
        results["processed"] = str(transcode_video(str(upload_path), file_id, target_quality))

    results["duration"] = get_video_duration(str(upload_path))

    return {"file_id": file_id, "results": results}


@app.get("/thumbnail/{file_id}")
def get_thumbnail(file_id: str):
    thumbnails = list(THUMBNAILS_DIR.glob(f"{file_id}.*"))
    if not thumbnails:
        raise HTTPException(404, "Thumbnail not found")
    return {"path": str(thumbnails[0])}


def get_video_metadata(path: str) -> dict:
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    
    meta = {
        "width": int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
        "height": int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
        "fps": fps,
        "frames": frames,
        "duration": int(frames / fps) if fps > 0 else 0
    }
    cap.release()
    return meta

def get_video_duration(path: str) -> int:
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS)
    frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    cap.release()
    return int(frames / fps) if fps > 0 else 0


def generate_video_thumbnail(path: str, file_id: str) -> Path:
    cap = cv2.VideoCapture(path)
    frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    
    cap.set(cv2.CAP_PROP_POS_FRAMES, int(frames * 0.1))
    ret, frame = cap.read()
    
    if not ret:
        cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
        ret, frame = cap.read()
    
    if not ret:
        cap.release()
        raise Exception("Can't read video frame")
    
    thumb_path = THUMBNAILS_DIR / f"{file_id}.jpg"
    h, w = frame.shape[:2]
    new_w = 640
    new_h = int(h * (new_w / w))
    resized = cv2.resize(frame, (new_w, new_h))
    
    cv2.imwrite(str(thumb_path), resized)
    cap.release()
    return thumb_path


def transcode_video(input_path: str, file_id: str, quality: str = "720p") -> Path:
    output = PROCESSED_DIR / f"{file_id}_{quality}.mp4"
    
    qualities = {
        "360p": (360, "500k"),
        "480p": (480, "1000k"),
        "720p": (720, "2500k"),
        "1080p": (1080, "5000k")
    }
    
    height, bitrate = qualities.get(quality, qualities["720p"])
    
    cmd = [
        'ffmpeg', '-i', input_path,
        '-vf', f'scale=-2:{height}',
        '-c:v', 'libx264', '-b:v', bitrate,
        '-c:a', 'aac', '-b:a', '128k',
        '-y', str(output)
    ]
    
    try:
        subprocess.run(cmd, check=True, capture_output=True)
        return output
    except subprocess.CalledProcessError as e:
        raise Exception(f"FFmpeg error: {e.stderr.decode()}")


@app.delete("/video/{file_id}")
def delete_video(file_id: str):
    deleted = []
    for dir in [UPLOAD_DIR, PROCESSED_DIR, THUMBNAILS_DIR]:
        for file in dir.glob(f"{file_id}*"):
            file.unlink()
            deleted.append(str(file))
    return {"deleted": deleted}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

