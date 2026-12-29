import sys, glob, re, soundfile as sf, sherpa_onnx, scipy.signal as ss, subprocess, os; from lib import *
D='sherpa-onnx-whisper-small/small-'; W=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',tokens=D+'tokens.txt',language='fr',num_threads=int(os.environ.get('FILS','2')))
def listen(x,sr):
    s=W.create_stream(); s.set_option('max_tokens_per_second','20'); s.accept_waveform(sr,x.astype('float32')); W.decode_stream(s); return s.result.text
