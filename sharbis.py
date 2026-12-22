"""
SHARBIS para Windows: escucha local continua y se activa al oír "Sharbis".
El reconocimiento de voz se realiza en la PC con Vosk; no se envía audio a la nube.
"""
from __future__ import annotations

import json
import queue
import re
import sys
import unicodedata
import webbrowser
from datetime import datetime
from pathlib import Path
from urllib.parse import quote_plus

import ollama
import pyttsx3
import sounddevice as sd
from vosk import KaldiRecognizer, Model

BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "models" / "vosk-model-small-es-0.42"
SAMPLE_RATE = 16000
BLOCK_SIZE = 8000
WAKE_WORDS = ("sharbis", "sharvis", "charbis", "charvis", "jarvis")
OLLAMA_MODEL = "llama3.2"
MAX_HISTORY_MESSAGES = 16


def normalizar(texto: str) -> str:
    texto = unicodedata.normalize("NFD", texto.lower())
    texto = "".join(c for c in texto if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ ]+", " ", texto).strip()


class Sharbis:
    def __init__(self) -> None:
        self.audio_queue: queue.Queue[bytes] = queue.Queue(maxsize=30)
        self.engine = pyttsx3.init()
        self.configurar_voz()
        self.history = [{
            "role": "system",
            "content": (
                "Sos SHARBIS, un asistente personal inspirado en los asistentes "
                "de ciencia ficción, pero honesto sobre tus capacidades. Hablá en "
                "español argentino, con claridad, calidez y precisión. No digas que "
                "abriste, modificaste o ejecutaste algo si no ocurrió. Nunca pidas "
                "ni ejecutes comandos de sistema arbitrarios."
            ),
        }]
        self.esperando_orden = False
        self.activo = True

    def configurar_voz(self) -> None:
        voces = self.engine.getProperty("voices")
        for voz in voces:
            nombre = normalizar(f"{voz.name} {voz.id}")
            if "spanish" in nombre or "espanol" in nombre or "sabina" in nombre":
                self.engine.setProperty("voice", voz.id)
                break
        self.engine.setProperty("rate", 180)

    def hablar(self, texto: str, stream=None) -> None:
        print(f"SHARBIS: {texto}", flush=True)
        if stream is not None:
            try:
                stream.stop()
            except Exception:
                pass
        self.engine.say(texto)
        self.engine.runAndWait()
        self.vaciar_cola()
        if stream is not None and self.activo:
            try:
                stream.start()
            except Exception:
                pass

    def vaciar_cola(self) -> None:
        while True:
            try:
                self.audio_queue.get_nowait()
            except queue.Empty:
                break

    def callback_audio(self, indata, frames, time_info, status) -> None:
        if status:
            print(f"Audio: {status}", file=sys.stderr)
        try:
            self.audio_queue.put_nowait(bytes(indata))
        except queue.Full:
            pass

    def ejecutar_orden(self, orden: str, stream) -> None:
        orden_limpia = normalizar(orden)
        if not orden_limpia:
            self.hablar("No llegué a entender la orden. Probá otra vez.", stream)
            return

        if any(x in orden_limpia for x in ("apagate", "apaga sharbis", "cerrate", "hasta luego")):
            self.hablar("De acuerdo. Hasta luego.", stream)
            self.activo = False
            return

        if "hora" in orden_limpia:
            self.hablar("Son las " + datetime.now().strftime("%H:%M"), stream)
            return
        if "fecha" in orden_limpia or "que dia" in orden_limpia:
            self.hablar("Hoy es " + datetime.now().strftime("%d/%m/%Y"), stream)
            return

        if re.search(r"\b(abr[ií]|abre|abrime)\s+(youtube|you tube)\b", orden_limpia):
            webbrowser.open("https://www.youtube.com")
            self.hablar("Abriendo YouTube.", stream)
            return
        if re.search(r"\b(abr[ií]|abre|abrime)\s+google\b", orden_limpia):
            webbrowser.open("https://www.google.com")
            self.hablar("Abriendo Google.", stream)
            return

        match = re.search(r"\b(busca|buscame|buscar)\s+(?:en\s+)?(youtube|google)\s+(.+)", orden_limpia)
        if match:
            plataforma, consulta = match.group(2), match.group(3)
            base = "https://www.youtube.com/results?search_query=" if plataforma == "youtube" else "https://www.google.com/search?q="
            webbrowser.open(base + quote_plus(consulta))
            self.hablar(f"Buscando {consulta} en {plataforma}.", stream)
            return

        self.consultar_cerebro(orden, stream)

    def consultar_cerebro(self, texto: str, stream) -> None:
        self.history.append({"role": "user", "content": texto})
        try:
            response = ollama.chat(
                model=OLLAMA_MODEL,
                messages=self.history,
                options={"temperature": 0.6},
            )
            answer = response["message"]["content"].strip()
            if not answer:
                answer = "No tengo una respuesta para eso todavía."
            self.history.append({"role": "assistant", "content": answer})
            self.history = [self.history[0]] + self.history[-MAX_HISTORY_MESSAGES:]
            self.hablar(answer, stream)
        except Exception as error:
            self.history.pop()
            print(f"Error de Ollama: {error}", file=sys.stderr)
            self.hablar(
                "No puedo conectarme con mi cerebro local. Revisá que Ollama esté abierto y que el modelo llama 3.2 esté instalado.",
                stream,
            )

    def procesar_frase(self, frase: str, stream) -> None:
        texto = normalizar(frase)
        if not texto:
            return

        patron = r"\b(" + "|".join(WAKE_WORDS) + r")\b"
        coincidencia = re.search(patron, texto)
        if not self.esperando_orden:
            if not coincidencia:
                return
            orden = texto[coincidencia.end():].strip()
            if orden:
                self.ejecutar_orden(orden, stream)
            else:
                self.esperando_orden = True
                self.hablar("Te escucho.", stream)
            return

        self.esperando_orden = False
        self.ejecutar_orden(texto, stream)

    def iniciar(self) -> None:
        if not MODEL_DIR.is_dir():
            print("Falta el modelo de voz. Ejecutá instalar_sharbis.ps1 primero.")
            return

        print("Cargando reconocimiento de voz local...", flush=True)
        model = Model(str(MODEL_DIR))
        recognizer = KaldiRecognizer(model, SAMPLE_RATE)
        print("SHARBIS está escuchando. Decí «SHARBIS» para activarlo.", flush=True)

        with sd.RawInputStream(
            samplerate=SAMPLE_RATE,
            blocksize=BLOCK_SIZE,
            dtype="int16",
            channels=1,
            callback=self.callback_audio,
        ) as stream:
            self.hablar("Sistemas iniciados. Estoy escuchando.", stream)
            while self.activo:
                try:
                    data = self.audio_queue.get(timeout=1)
                except queue.Empty:
                    continue
                if recognizer.AcceptWaveform(data):
                    resultado = json.loads(recognizer.Result())
                    frase = resultado.get("text", "").strip()
                    if frase:
                        print(f"Detectado: {frase}")
                        self.procesar_frase(frase, stream)


if __name__ == "__main__":
    try:
        Sharbis().iniciar()
    except KeyboardInterrupt:
        print("\nSHARBIS detenido.")
    except Exception as exc:
        print(f"No se pudo iniciar SHARBIS: {exc}", file=sys.stderr)
        print("Revisá el micrófono, el modelo de voz y las dependencias.")
