/** Thin wrapper over getUserMedia + AnalyserNode. Nothing leaves the device. */
export class Mic {
  stream?: MediaStream;
  private ctx?: AudioContext;
  private analyser?: AnalyserNode;
  private buf = new Float32Array(1024);

  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.ctx = new AudioContext();
    await this.ctx.resume();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.ctx.createMediaStreamSource(this.stream).connect(this.analyser);
  }

  /** Root-mean-square loudness, 0..1 */
  level(): number {
    if (!this.analyser) return 0;
    this.analyser.getFloatTimeDomainData(this.buf);
    let s = 0;
    for (const v of this.buf) s += v * v;
    return Math.sqrt(s / this.buf.length);
  }

  wave(): Float32Array { this.analyser?.getFloatTimeDomainData(this.buf); return this.buf; }

  stop() {
    this.stream?.getTracks().forEach(t => t.stop());
    void this.ctx?.close();
    this.stream = this.ctx = this.analyser = undefined;
  }
}
