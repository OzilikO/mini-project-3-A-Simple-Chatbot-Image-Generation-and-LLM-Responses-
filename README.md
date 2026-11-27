# EE471 Mini Project #3: AI Image & Chat Studio

A simple web application combining a conversational chatbot, speech-to-text microphone input, and text-to-image generation using Hugging Face `transformers` and `diffusers` with a Figma-designed interface.

## Links

- **Figma design:** https://www.figma.com/make/ViVBT4TqhmZaV5y29pqRbu/AI-Image-and-Chat-Studio?t=zWug7eGVgiS1WEJ3-1

## Features & Models

1. **Image Generation**: Uses `sd-legacy/stable-diffusion-v1-5` (`StableDiffusionPipeline`) to generate images from text prompts.
2. **Chatbot**: Uses `HuggingFaceTB/SmolLM2-360M-Instruct` (`pipeline("text-generation")`) for conversational replies.
3. **Speech-to-Text (Microphone)**: Uses `openai/whisper-large-v3` (`pipeline("automatic-speech-recognition")`) with `soundfile` to transcribe recorded audio into the message box.

## Project Structure

```
├── app.py              # FastAPI server & AIStudio Hugging Face wrapper
├── static/
│   ├── index.html      # Figma UI layout + minimal vanilla JS
│   ├── style.css       # Figma CSS styles
│   └── ai-studio-art.png
└── figmaUI/            # Original Figma Make export
```

## How to Run

```bash
pip install -r requirements.txt
python3 app.py
```

Then open `http://localhost:7860` in your browser.
