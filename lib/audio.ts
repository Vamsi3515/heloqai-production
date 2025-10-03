let streamRef: MediaStream | null = null;
let mediaRecorder: MediaRecorder | null = null;
let audioChunks: Blob[] = [];
let currentAudioElement: HTMLAudioElement | null = null;

export const startMicStream = async (): Promise<MediaRecorder | null> => {
  try {
    console.log("[startMicStream] Requesting microphone access...");
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef = stream;
    mediaRecorder = new MediaRecorder(stream);
    audioChunks = [];

    mediaRecorder.ondataavailable = (event) => {
      console.log("[MediaRecorder] Data available:", event.data.size, "bytes");
      audioChunks.push(event.data);
    };

    mediaRecorder.onstop = () => {
      console.log(
        "[MediaRecorder] Recording stopped. Total chunks collected:",
        audioChunks.length
      );
    };

    mediaRecorder.onerror = (event) => {
      console.error(
        "[MediaRecorder] Error:",
        (event as unknown as MediaRecorderEventMap).error
      );
    };

    console.log(
      "[startMicStream] Microphone stream started and MediaRecorder initialized."
    );
    return mediaRecorder;
  } catch (error) {
    console.error("[startMicStream] Error accessing microphone:", error);
    throw error;
  }
};

export const recordUserSpeech = async (
  timeoutMs: number = 10000
): Promise<Blob> => {
  return new Promise(async (resolve, reject) => {
    // Check if Apple device
    const isApple = /iPad|iPhone|iPod/.test(navigator.userAgent);

    if (isApple) {
      // ------------------------------
      // Use Web Audio API for Apple
      // ------------------------------
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        const audioCtx = new AudioContext({ sampleRate: 16000 });
        const source = audioCtx.createMediaStreamSource(stream);
        const processor = audioCtx.createScriptProcessor(4096, 1, 1);
        const chunks: Float32Array[] = [];

        processor.onaudioprocess = (e) => {
          chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
        };

        source.connect(processor);
        processor.connect(audioCtx.destination);

        const stopRecording = () => {
          processor.disconnect();
          source.disconnect();
          stream.getTracks().forEach((track) => track.stop());

          // Convert Float32Array chunks to Int16 PCM
          let totalLength = chunks.reduce((sum, arr) => sum + arr.length, 0);
          const result = new Int16Array(totalLength);
          let offset = 0;
          for (const chunk of chunks) {
            for (let i = 0; i < chunk.length; i++) {
              let s = Math.max(-1, Math.min(1, chunk[i]));
              result[offset++] = s < 0 ? s * 0x8000 : s * 0x7fff;
            }
          }

          // Convert to Blob
          const audioBlob = new Blob([result.buffer], {
            type: "audio/wav", // <-- Change from "application/octet-stream"
          });
          resolve(audioBlob);
        };

        // Stop after timeoutMs
        setTimeout(stopRecording, timeoutMs);
      } catch (err) {
        reject(err);
      }
    } else {
      // ------------------------------
      // Keep original MediaRecorder flow
      // ------------------------------
      if (!mediaRecorder) {
        console.error("[recordUserSpeech] MediaRecorder is not initialized.");
        return reject(
          new Error("MediaRecorder not initialized. Call startMicStream first.")
        );
      }

      if (mediaRecorder.state === "recording") {
        console.warn(
          "[recordUserSpeech] MediaRecorder is already recording. Stopping existing recording."
        );
        mediaRecorder.stop();
        return reject(new Error("MediaRecorder already recording."));
      }

      audioChunks = [];

      let timeoutId: NodeJS.Timeout;

      const handleDataAvailable = (event: BlobEvent) => {
        if (event.data.size > 0) audioChunks.push(event.data);
      };

      const handleStop = () => {
        const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
        mediaRecorder?.removeEventListener(
          "dataavailable",
          handleDataAvailable
        );
        mediaRecorder?.removeEventListener("stop", handleStop);
        if (timeoutId) clearTimeout(timeoutId);

        if (audioBlob.size === 0) reject(new Error("No audio recorded."));
        else resolve(audioBlob);
      };

      mediaRecorder.addEventListener("dataavailable", handleDataAvailable);
      mediaRecorder.addEventListener("stop", handleStop);

      mediaRecorder.start();
      timeoutId = setTimeout(() => {
        if (mediaRecorder && mediaRecorder.state === "recording")
          mediaRecorder.stop();
      }, timeoutMs);
    }
  });
};

export const stopMicStream = () => {
  if (mediaRecorder && mediaRecorder.state !== "inactive") {
    console.log("[stopMicStream] Stopping MediaRecorder...");
    mediaRecorder.stop();
  }
  if (streamRef) {
    console.log("[stopMicStream] Stopping media stream tracks...");
    streamRef.getTracks().forEach((track) => track.stop());
    streamRef = null;
  }
  mediaRecorder = null;
  audioChunks = [];
  console.log(
    "[stopMicStream] Microphone stream stopped and resources released."
  );
};

export const playAudio = async (audioBlob: Blob): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (audioBlob.size === 0) {
      console.warn("[playAudio] Attempted to play empty audio blob.");
      return resolve();
    }
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);

    audio.onended = () => {
      console.log("[playAudio] Audio playback ended.");
      URL.revokeObjectURL(audioUrl);
      resolve();
    };

    audio.onerror = (e) => {
      console.error("[playAudio] Audio playback error:", e);
      URL.revokeObjectURL(audioUrl);
      reject(new Error("Audio playback failed."));
    };

    console.log("[playAudio] Starting audio playback...");
    audio.play().catch((error) => {
      console.error("[playAudio] Error playing audio:", error);
      URL.revokeObjectURL(audioUrl);
      reject(error);
    });
  });
};

export const stopAllAudio = () => {
  if (currentAudioElement) {
    console.log("[stopAllAudio] Stopping current audio element.");
    currentAudioElement.pause();
    currentAudioElement.currentTime = 0;
    if (
      currentAudioElement.src &&
      currentAudioElement.src.startsWith("blob:")
    ) {
      URL.revokeObjectURL(currentAudioElement.src);
    }
    currentAudioElement = null;
  }
};
