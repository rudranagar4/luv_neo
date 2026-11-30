// AudioWorkletProcessor for low-latency PCM audio slicing
// Directly based on the reference pcm-framer.worklet architecture

declare class AudioWorkletProcessor {
  readonly port: MessagePort;
  process(
    inputs: Float32Array[][],
    outputs: Float32Array[][],
    parameters: Record<string, Float32Array>
  ): boolean;
}

declare function registerProcessor(
  name: string,
  processorCtor: new (options?: any) => AudioWorkletProcessor
): void;

class PcmFramerProcessor extends AudioWorkletProcessor {
  private frameSize: number;
  private buffer: Float32Array = new Float32Array(0);
  private active = true;

  constructor(options?: any) {
    super();
    const sampleRate = options?.processorOptions?.sampleRate ?? 16000;
    // 10ms frame size: at 16kHz, this is 160 samples
    this.frameSize = Math.floor(sampleRate / 100);

    this.port.onmessage = (event) => {
      if (event.data === 'stop') {
        this.active = false;
      } else if (event.data === 'reset') {
        this.buffer = new Float32Array(0);
      }
    };
  }

  process(inputs: Float32Array[][]): boolean {
    const inputChannel = inputs[0]?.[0];
    if (!inputChannel || inputChannel.length === 0) {
      return this.active;
    }

    // Append new samples to buffer
    const merged = new Float32Array(this.buffer.length + inputChannel.length);
    merged.set(this.buffer);
    merged.set(inputChannel, this.buffer.length);
    this.buffer = merged;

    // Emit fixed-size frames
    while (this.buffer.length >= this.frameSize) {
      const frame = this.buffer.slice(0, this.frameSize);
      this.buffer = this.buffer.slice(this.frameSize);

      // Convert to 16-bit PCM for standard Speech-to-Text / LLM audio ingestion
      const pcm16 = new Int16Array(frame.length);
      for (let i = 0; i < frame.length; i++) {
        const s = Math.max(-1, Math.min(1, frame[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }

      this.port.postMessage(pcm16.buffer, [pcm16.buffer]);
    }

    return this.active;
  }
}

registerProcessor('pcm-framer', PcmFramerProcessor);

export {};
