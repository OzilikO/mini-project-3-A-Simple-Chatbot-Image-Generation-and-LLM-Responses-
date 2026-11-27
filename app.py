"""
EE471 Mini Project #3: A Simple Chatbot, Image Generation, and LLM Responses
Simple FastAPI backend using Hugging Face Transformers & Diffusers.
"""

import base64
import io
import torch
import soundfile as sf
from fastapi import FastAPI, File, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from transformers import pipeline
from diffusers import StableDiffusionPipeline


class AIStudio:
    """Wraps Hugging Face pipelines for Chat, Image Generation, and Speech-to-Text."""

    def __init__(self):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self._chatbot = None
        self._image_pipe = None
        self._asr = None

    def chat(self, message: str, history: list) -> str:
        """Generate a chatbot reply using SmolLM2-360M-Instruct."""
        if self._chatbot is None:
            self._chatbot = pipeline(
                "text-generation",
                model="HuggingFaceTB/SmolLM2-360M-Instruct",
                device=self.device,
            )

        messages = [
            {
                "role": "system",
                "content": (
                    "You are a creative assistant. When asked to describe an image or scene, "
                    "output only a vivid visual description in one sentence. Otherwise, answer briefly."
                ),
            },
            # Few-shot examples to anchor the exact output style for the 360M model
            {"role": "user", "content": "Give me an idea for a futuristic city picture."},
            {
                "role": "assistant",
                "content": "Here is the prompt: A cyberpunk neon skyline at night with flying cars reflecting on rain-soaked streets, cinematic lighting, highly detailed.",
            },
            {"role": "user", "content": "Describe a cat with galaxy eyes for a drawing."},
            {
                "role": "assistant",
                "content": "Here is the prompt: A fluffy black cat with glowing nebula eyes filled with swirling stars and purple galaxies, digital art, soft cosmic lighting.",
            },
            *history[-4:],  # Keep recent context only so old turns don't bloat the 360M window
            {"role": "user", "content": message},
        ]

        output = self._chatbot(
            messages,
            max_new_tokens=60,
            do_sample=True,
            temperature=0.4,
            top_p=0.9,
            repetition_penalty=1.15,
        )

        reply = output[0]["generated_text"][-1]["content"].strip()
        # Strip accidental surrounding quotes if the model adds them
        return reply.strip('"').strip("'")

    def generate_image(self, prompt: str) -> str:
        """Generate an image using Stable Diffusion v1.5 and return a base64 PNG data URL."""
        if self._image_pipe is None:
            dtype = torch.float16 if self.device == "cuda" else torch.float32
            variant = "fp16" if self.device == "cuda" else None
            self._image_pipe = StableDiffusionPipeline.from_pretrained(
                "sd-legacy/stable-diffusion-v1-5",
                variant=variant,
                torch_dtype=dtype,
                safety_checker=None,
                requires_safety_checker=False,
            ).to(self.device)

        image = self._image_pipe(
            prompt,
            width=768,
            height=384,
            num_inference_steps=25,
        ).images[0]
        buffer = io.BytesIO()
        image.save(buffer, format="PNG")
        encoded = base64.b64encode(buffer.getvalue()).decode("utf-8")
        return f"data:image/png;base64,{encoded}"

    def transcribe(self, audio_bytes: bytes) -> str:
        """Transcribe WAV audio bytes using OpenAI Whisper Large v3 (same as Week 9)."""
        if self._asr is None:
            self._asr = pipeline(
                "automatic-speech-recognition",
                model="openai/whisper-large-v3",
                device=self.device,
            )

        audio_data, sample_rate = sf.read(io.BytesIO(audio_bytes))
        if audio_data.ndim > 1:
            audio_data = audio_data.mean(axis=1)
        result = self._asr({"raw": audio_data, "sampling_rate": sample_rate})
        return result["text"].strip()


app = FastAPI(title="EE471 Mini Project 3 - AI Image & Chat Studio")
studio = AIStudio()


class ChatRequest(BaseModel):
    message: str
    history: list = []


class PromptRequest(BaseModel):
    prompt: str


@app.get("/")
def index():
    return FileResponse("static/index.html")


@app.post("/api/chat")
def api_chat(req: ChatRequest):
    reply = studio.chat(req.message, req.history)
    return {"reply": reply}


@app.post("/api/generate")
def api_generate(req: PromptRequest):
    image_url = studio.generate_image(req.prompt)
    return {"image": image_url}


@app.post("/api/transcribe")
async def api_transcribe(file: UploadFile = File(...)):
    audio_bytes = await file.read()
    text = studio.transcribe(audio_bytes)
    return {"text": text}


app.mount("/static", StaticFiles(directory="static"), name="static")

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=7860)
