"""
Sharbis básico para PC.
Instalar:  pip install SpeechRecognition PyAudio pyttsx3 ollama
Además:    instalar Ollama (ollama.com) y correr:  ollama pull llama3.2
"""
import datetime
import webbrowser

import ollama
import pyttsx3
import speech_recognition as sr

MODELO = "llama3.2"
historial = [{"role": "system",
              "content": "Sos Sharbis, un asistente. Respondé en español, breve y claro."}]


def hablar(texto):
    print("Sharbis:", texto)
    motor = pyttsx3.init()
    for voz in motor.getProperty("voices"):
        if "spanish" in voz.name.lower() or "español" in voz.name.lower():
            motor.setProperty("voice", voz.id)
            break
    motor.say(texto)
    motor.runAndWait()


def escuchar(reconocedor, micro):
    print("Escuchando...")
    try:
        audio = reconocedor.listen(micro, timeout=5, phrase_time_limit=10)
        texto = reconocedor.recognize_google(audio, language="es-AR")
        print("Vos:", texto)
        return texto.lower()
    except (sr.WaitTimeoutError, sr.UnknownValueError):
        return ""
    except sr.RequestError:
        print("No pude conectarme para reconocer la voz. Revisá internet.")
        return ""


def responder(orden):
    if "qué hora" in orden:
        return "Son las " + datetime.datetime.now().strftime("%H:%M")
    if "abrí youtube" in orden or "abre youtube" in orden:
        webbrowser.open("https://youtube.com")
        return "Abriendo YouTube"
    if "abrí google" in orden or "abre google" in orden:
        webbrowser.open("https://google.com")
        return "Abriendo Google"

    historial.append({"role": "user", "content": orden})
    try:
        texto = ollama.chat(model=MODELO, messages=historial)["message"]["content"]
    except Exception as error:
        historial.pop()
        print(error)
        return "No pude usar el modelo. Fijate que Ollama esté abierto."
    historial.append({"role": "assistant", "content": texto})
    return texto


def main():
    reconocedor = sr.Recognizer()
    with sr.Microphone() as micro:
        reconocedor.adjust_for_ambient_noise(micro, duration=1)
        hablar("Hola, soy Sharbis. Decí mi nombre y después tu pedido.")
        while True:
            frase = escuchar(reconocedor, micro)
            # El reconocedor puede escribir el nombre de distintas formas
            nombre = next((n for n in ("sharbis", "sharvis", "charbis", "charvis", "jarvis") if n in frase), None)
            if not nombre:
                continue
            orden = frase.split(nombre, 1)[1].strip(" ,")
            if not orden:
                hablar("Decime")
                orden = escuchar(reconocedor, micro)
            if "salir" in orden or "apagate" in orden or "apagá" in orden:
                hablar("Hasta luego")
                break
            if orden:
                hablar(responder(orden))


if __name__ == "__main__":
    main()
